<?php

declare(strict_types=1);
require_once __DIR__ . '/application-common.php';

function fetchInternTrackInternship(PDO $pdo, int $id): ?array
{
    $statement = $pdo->prepare(
        'SELECT internship.id, internship.company_id AS companyId,
                owner.firebase_uid AS ownerUid, owner.email AS ownerEmail,
                internship.title, COALESCE(company.company_name, \'InternTrack\') AS company,
                internship.category, internship.work_type AS type,
                internship.location, internship.salary, internship.description,
                internship.requirements, internship.deadline,
                internship.status AS approvalStatus
         FROM internships AS internship
         LEFT JOIN companies AS company ON company.id = internship.company_id
         LEFT JOIN users AS owner ON owner.id = company.user_id
         WHERE internship.id = ?
         LIMIT 1'
    );
    $statement->execute([$id]);
    $internship = $statement->fetch();

    return $internship ?: null;
}

$method = $_SERVER['REQUEST_METHOD'] ?? '';
if (!in_array($method, ['GET', 'POST', 'PUT', 'DELETE'], true)) {
    jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
}

try {
    $pdo = getDatabase();

    if ($method === 'GET') {
        $headers = function_exists('getallheaders') ? getallheaders() : [];
        $authorization = $_SERVER['HTTP_AUTHORIZATION']
            ?? $headers['Authorization']
            ?? $headers['authorization']
            ?? '';
        $account = null;
        if ($authorization !== '') {
            $account = getApplicationAccount($pdo, verifyFirebaseToken());
        }

        if ($account && isInternTrackAdmin($account)) {
            $statement = $pdo->query(
                'SELECT internship.id, internship.company_id AS companyId,
                        owner.firebase_uid AS ownerUid, owner.email AS ownerEmail,
                        internship.title, COALESCE(company.company_name, \'InternTrack\') AS company,
                        internship.category, internship.work_type AS type,
                        internship.location, internship.salary, internship.description,
                        internship.requirements, internship.deadline,
                        internship.status AS approvalStatus
                 FROM internships AS internship
                 LEFT JOIN companies AS company ON company.id = internship.company_id
                 LEFT JOIN users AS owner ON owner.id = company.user_id
                 ORDER BY internship.created_at DESC'
            );
        } elseif ($account && isApprovedInternTrackCompany($pdo, $account)) {
            $company = getInternTrackCompany($pdo, (int) $account['id']);
            $statement = $pdo->prepare(
                'SELECT internship.id, internship.company_id AS companyId,
                        CASE WHEN internship.company_id = ? THEN owner.firebase_uid ELSE NULL END AS ownerUid,
                        CASE WHEN internship.company_id = ? THEN owner.email ELSE NULL END AS ownerEmail,
                        internship.title, COALESCE(company.company_name, \'InternTrack\') AS company,
                        internship.category, internship.work_type AS type,
                        internship.location, internship.salary, internship.description,
                        internship.requirements, internship.deadline,
                        internship.status AS approvalStatus
                 FROM internships AS internship
                 LEFT JOIN companies AS company ON company.id = internship.company_id
                 LEFT JOIN users AS owner ON owner.id = company.user_id
                 WHERE (internship.status = \'published\'
                        AND (internship.company_id IS NULL
                             OR company.verification_status = \'approved\'))
                    OR internship.company_id = ?
                 ORDER BY internship.created_at DESC'
            );
            $statement->execute([
                (int) $company['id'],
                (int) $company['id'],
                (int) $company['id'],
            ]);
        } else {
            $statement = $pdo->query(
                'SELECT internship.id, NULL AS companyId,
                        NULL AS ownerUid, NULL AS ownerEmail,
                        internship.title, COALESCE(company.company_name, \'InternTrack\') AS company,
                        internship.category, internship.work_type AS type,
                        internship.location, internship.salary, internship.description,
                        internship.requirements, internship.deadline,
                        internship.status AS approvalStatus
                 FROM internships AS internship
                 LEFT JOIN companies AS company ON company.id = internship.company_id
                 WHERE internship.status = \'published\'
                   AND (internship.company_id IS NULL
                        OR company.verification_status = \'approved\')
                 ORDER BY internship.created_at DESC'
            );
        }

        $rows = $statement->fetchAll();
        foreach ($rows as &$row) {
            $row['id'] = (string) $row['id'];
            $row['companyId'] = $row['companyId'] === null
                ? null
                : (int) $row['companyId'];
        }
        unset($row);

        jsonResponse(['success' => true, 'jobs' => $rows]);
    }

    $account = getApplicationAccount($pdo, verifyFirebaseToken());
    $isAdmin = isInternTrackAdmin($account);
    $isCompany = isApprovedInternTrackCompany($pdo, $account);
    $input = json_decode(file_get_contents('php://input'), true);

    if (!is_array($input)) {
        jsonResponse(['success' => false, 'message' => 'Invalid request.'], 400);
    }

    if ($method === 'DELETE') {
        $id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);
        if (!$id || $id < 1) {
            jsonResponse(['success' => false, 'message' => 'Invalid internship.'], 422);
        }
        if (!$isAdmin && !$isCompany) {
            jsonResponse(['success' => false, 'message' => 'Approved Company or Admin access required.'], 403);
        }

        $pdo->beginTransaction();
        $internship = $pdo->prepare(
            'SELECT id, company_id FROM internships WHERE id = ? LIMIT 1 FOR UPDATE'
        );
        $internship->execute([$id]);
        $record = $internship->fetch();
        if (!$record) {
            $pdo->rollBack();
            jsonResponse(['success' => false, 'message' => 'Internship not found.'], 404);
        }

        if (!$isAdmin) {
            $company = getInternTrackCompany($pdo, (int) $account['id']);
            if (!$company || (int) $record['company_id'] !== (int) $company['id']) {
                $pdo->rollBack();
                jsonResponse(['success' => false, 'message' => 'You do not own this internship.'], 403);
            }
        }

        $applications = $pdo->prepare(
            'SELECT COUNT(*) FROM applications WHERE internship_id = ?'
        );
        $applications->execute([$id]);
        if ((int) $applications->fetchColumn() > 0) {
            $pdo->rollBack();
            jsonResponse([
                'success' => false,
                'message' => 'This internship has applications and cannot be deleted.',
            ], 409);
        }

        $delete = $pdo->prepare('DELETE FROM internships WHERE id = ?');
        $delete->execute([$id]);
        $pdo->commit();
        jsonResponse(['success' => true, 'message' => 'Internship deleted.']);
    }

    if (!$isAdmin && !$isCompany) {
        jsonResponse([
            'success' => false,
            'message' => 'Only Admin or approved Company accounts can manage internships.',
        ], 403);
    }

    $id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);
    if ($method === 'PUT' && (!$id || $id < 1)) {
        jsonResponse(['success' => false, 'message' => 'Invalid internship.'], 422);
    }

    $title = trim((string) ($input['title'] ?? ''));
    $companyName = trim((string) ($input['company'] ?? ''));
    $category = trim((string) ($input['category'] ?? ''));
    $workType = trim((string) ($input['type'] ?? ''));
    $location = trim((string) ($input['location'] ?? ''));
    $salary = trim((string) ($input['salary'] ?? 'Not specified'));
    $description = trim((string) ($input['description'] ?? ''));
    $requirements = trim((string) ($input['requirements'] ?? ''));
    $deadline = trim((string) ($input['deadline'] ?? ''));
    $parsedDeadline = DateTime::createFromFormat('!Y-m-d', $deadline);

    if (
        $title === '' || strlen($title) > 255 ||
        $companyName === '' ||
        $category === '' || strlen($category) > 100 ||
        $workType === '' || strlen($workType) > 50 ||
        $location === '' || strlen($location) > 255 ||
        strlen($salary) > 100 ||
        $description === '' || strlen($description) > 10000 ||
        $requirements === '' || strlen($requirements) > 10000 ||
        !$parsedDeadline || $parsedDeadline->format('Y-m-d') !== $deadline
    ) {
        jsonResponse([
            'success' => false,
            'message' => 'Please complete all internship fields correctly.',
        ], 422);
    }

    if ($isCompany) {
        $company = getInternTrackCompany($pdo, (int) $account['id']);
        $companyId = (int) $company['id'];
        $companyName = $company['company_name'];
    } else {
        $companyStatement = $pdo->prepare(
            "SELECT id, company_name
             FROM companies
             WHERE company_name = ? AND verification_status = 'approved'
             ORDER BY id
             LIMIT 1"
        );
        $companyStatement->execute([$companyName]);
        $company = $companyStatement->fetch();
        if (!$company) {
            jsonResponse([
                'success' => false,
                'message' => 'Admin internships must be linked to an approved company by its exact name.',
            ], 422);
        }
        $companyId = (int) $company['id'];
        $companyName = $company['company_name'];
    }

    if ($method === 'PUT') {
        $existing = $pdo->prepare(
            'SELECT id, company_id, status FROM internships WHERE id = ? LIMIT 1'
        );
        $existing->execute([$id]);
        $record = $existing->fetch();
        if (!$record) {
            jsonResponse(['success' => false, 'message' => 'Internship not found.'], 404);
        }
        if (!$isAdmin && (int) $record['company_id'] !== $companyId) {
            jsonResponse(['success' => false, 'message' => 'You do not own this internship.'], 403);
        }

        $status = $isAdmin ? $record['status'] : 'pending';
        $update = $pdo->prepare(
            'UPDATE internships
             SET company_id = ?, title = ?, category = ?, work_type = ?,
                 location = ?, salary = ?, description = ?, requirements = ?,
                 deadline = ?, status = ?, updated_at = NOW()
             WHERE id = ?'
        );
        $update->execute([
            $companyId, $title, $category, $workType, $location,
            $salary !== '' ? $salary : 'Not specified', $description,
            $requirements, $deadline, $status, $id,
        ]);
        $saved = fetchInternTrackInternship($pdo, (int) $id);
        jsonResponse([
            'success' => true,
            'message' => $isAdmin
                ? 'Internship updated.'
                : 'Internship updated and sent for Admin review.',
            'job' => $saved,
        ]);
    }

    $status = $isAdmin ? 'published' : 'pending';
    $insert = $pdo->prepare(
        'INSERT INTO internships
            (company_id, title, category, work_type, location, salary,
             description, requirements, deadline, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $insert->execute([
        $companyId, $title, $category, $workType, $location,
        $salary !== '' ? $salary : 'Not specified', $description,
        $requirements, $deadline, $status,
    ]);

    $saved = fetchInternTrackInternship($pdo, (int) $pdo->lastInsertId());
    $saved['id'] = (string) $saved['id'];
    jsonResponse([
        'success' => true,
        'message' => $isAdmin
            ? 'Internship published.'
            : 'Internship submitted. Waiting for Admin approval.',
        'job' => $saved,
    ], 201);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('InternTrack internships API error: ' . $e->getMessage());
    jsonResponse([
        'success' => false,
        'message' => 'Unable to process internships.',
    ], 500);
}
