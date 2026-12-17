<?php

declare(strict_types=1);
require_once __DIR__ . '/application-common.php';

if (!in_array($_SERVER['REQUEST_METHOD'] ?? '', ['GET', 'POST'], true)) {
    jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
}

try {
    $pdo = getDatabase();
    $account = getApplicationAccount($pdo, verifyFirebaseToken());
    $isAdmin = isInternTrackAdmin($account);
    $company = $account['role'] === 'company'
        ? getInternTrackCompany($pdo, (int) $account['id'])
        : null;
    $isCompany = $company !== null
        && $company['verification_status'] === 'approved';

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $applicationId = null;
        if (isset($_GET['application_id'])) {
            $applicationId = filter_var(
                $_GET['application_id'],
                FILTER_VALIDATE_INT
            );
            if (!$applicationId || $applicationId < 1) {
                jsonResponse([
                    'success' => false,
                    'message' => 'Invalid application.',
                ], 422);
            }
        }

        $sql = 'SELECT message.id, message.application_id AS applicationId,
                       message.sender_id AS senderId,
                       message.receiver_id AS receiverId,
                       message.message, message.read_at AS readAt,
                       message.created_at AS createdAt,
                       sender.full_name AS senderName,
                       sender.role AS senderRole,
                       recipient.full_name AS receiverName,
                       internship.title AS internshipTitle
                FROM application_messages AS message
                INNER JOIN applications AS application
                  ON application.id = message.application_id
                INNER JOIN internships AS internship
                  ON internship.id = application.internship_id
                INNER JOIN users AS sender ON sender.id = message.sender_id
                INNER JOIN users AS recipient ON recipient.id = message.receiver_id';
        $where = [];
        $parameters = [];

        if (!$isAdmin) {
            if (!$isCompany && !in_array($account['role'], ['student', 'company'], true)) {
                jsonResponse([
                    'success' => false,
                    'message' => 'Message access is not available for this account.',
                ], 403);
            }
            if ($isCompany) {
                $where[] = '(application.student_id = ? OR internship.company_id = ?)';
                $parameters[] = (int) $account['id'];
                $parameters[] = (int) $company['id'];
            } else {
                $where[] = 'application.student_id = ?';
                $parameters[] = (int) $account['id'];
            }
        }
        if ($applicationId !== null) {
            $where[] = 'application.id = ?';
            $parameters[] = $applicationId;
        }
        if ($where) {
            $sql .= ' WHERE ' . implode(' AND ', $where);
        }
        $sql .= ' ORDER BY message.created_at ASC, message.id ASC';

        $statement = $pdo->prepare($sql);
        $statement->execute($parameters);
        $messages = $statement->fetchAll();

        $unreadIds = [];
        foreach ($messages as $message) {
            if (
                (int) $message['receiverId'] === (int) $account['id'] &&
                $message['readAt'] === null
            ) {
                $unreadIds[] = (int) $message['id'];
            }
        }
        if ($unreadIds) {
            $placeholders = implode(',', array_fill(0, count($unreadIds), '?'));
            $markRead = $pdo->prepare(
                "UPDATE application_messages
                 SET read_at = NOW()
                 WHERE receiver_id = ? AND read_at IS NULL
                   AND id IN ($placeholders)"
            );
            $markRead->execute(array_merge([(int) $account['id']], $unreadIds));
        }

        jsonResponse(['success' => true, 'messages' => $messages]);
    }

    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        jsonResponse(['success' => false, 'message' => 'Invalid request.'], 400);
    }

    $applicationId = filter_var(
        $input['applicationId'] ?? null,
        FILTER_VALIDATE_INT
    );
    $text = trim((string) ($input['message'] ?? ''));
    if (!$applicationId || $applicationId < 1 || $text === '' || strlen($text) > 5000) {
        jsonResponse([
            'success' => false,
            'message' => 'Please enter a valid message.',
        ], 422);
    }

    $statement = $pdo->prepare(
        'SELECT application.id, application.student_id,
                internship.company_id, company.user_id AS company_user_id,
                company.verification_status
         FROM applications AS application
         INNER JOIN internships AS internship
           ON internship.id = application.internship_id
         LEFT JOIN companies AS company ON company.id = internship.company_id
         WHERE application.id = ?
         LIMIT 1'
    );
    $statement->execute([$applicationId]);
    $application = $statement->fetch();
    if (!$application) {
        jsonResponse(['success' => false, 'message' => 'Application not found.'], 404);
    }

    if ($isAdmin) {
        $receiverId = (int) $application['student_id'];
    } elseif (
        $isCompany &&
        (int) $application['company_user_id'] === (int) $account['id']
    ) {
        $receiverId = (int) $application['student_id'];
    } elseif ((int) $application['student_id'] === (int) $account['id']) {
        if (
            $application['company_user_id'] === null ||
            $application['verification_status'] !== 'approved'
        ) {
            jsonResponse([
                'success' => false,
                'message' => 'This application has no approved Company recipient.',
            ], 409);
        }
        $receiverId = (int) $application['company_user_id'];
    } else {
        jsonResponse([
            'success' => false,
            'message' => 'You do not have permission to message this applicant.',
        ], 403);
    }

    $insert = $pdo->prepare(
        'INSERT INTO application_messages
            (application_id, sender_id, receiver_id, message)
         VALUES (?, ?, ?, ?)'
    );
    $insert->execute([
        $applicationId,
        $account['id'],
        $receiverId,
        $text,
    ]);

    jsonResponse([
        'success' => true,
        'message' => 'Message sent.',
        'messageId' => (int) $pdo->lastInsertId(),
    ], 201);
} catch (Throwable $e) {
    error_log('InternTrack application messages error: ' . $e->getMessage());
    jsonResponse([
        'success' => false,
        'message' => 'Unable to process application messages.',
    ], 500);
}
