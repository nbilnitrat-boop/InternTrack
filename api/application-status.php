<?php

declare(strict_types=1);

require_once __DIR__ . '/application-common.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    jsonResponse([
        'success' => false,
        'message' => 'Method not allowed.',
    ], 405);
}

$input = json_decode(file_get_contents('php://input'), true);

if (!is_array($input)) {
    jsonResponse([
        'success' => false,
        'message' => 'Invalid request.',
    ], 400);
}

$applicationId = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);

if (!$applicationId || $applicationId < 1) {
    jsonResponse([
        'success' => false,
        'message' => 'Invalid application.',
    ], 422);
}

$allowedStatuses = ['submitted', 'under_review', 'accepted', 'rejected'];

try {
    $pdo = getDatabase();
    $account = getApplicationAccount($pdo, verifyFirebaseToken());
    $isAdmin = isInternTrackAdmin($account);
    $isCompany = isApprovedInternTrackCompany($pdo, $account);

    $applicationStatement = $pdo->prepare(
        'SELECT application.id, internship.company_id
         FROM applications AS application
         INNER JOIN internships AS internship
           ON internship.id = application.internship_id
         WHERE application.id = ?
         LIMIT 1'
    );
    $applicationStatement->execute([$applicationId]);
    $application = $applicationStatement->fetch();

    if (!$application) {
        jsonResponse([
            'success' => false,
            'message' => 'Application not found.',
        ], 404);
    }

    if (
        !$isAdmin &&
        !(
            $isCompany &&
            (int) $application['company_id'] ===
                (int) getInternTrackCompany($pdo, (int) $account['id'])['id']
        )
    ) {
        jsonResponse([
            'success' => false,
            'message' => 'You do not have permission to update this application.',
        ], 403);
    }

    if (array_key_exists('status', $input)) {
        $status = (string) $input['status'];
        if (!in_array($status, $allowedStatuses, true)) {
            jsonResponse([
                'success' => false,
                'message' => 'Invalid application status.',
            ], 422);
        }

        $update = $pdo->prepare(
            'UPDATE applications SET status = ?, updated_at = NOW() WHERE id = ?'
        );
        $update->execute([$status, $applicationId]);
    } else {
        jsonResponse([
            'success' => false,
            'message' => 'No valid application update was provided.',
        ], 422);
    }

    jsonResponse([
        'success' => true,
        'message' => 'Application status updated.',
    ]);
} catch (Throwable $e) {
    error_log('InternTrack application update error: ' . $e->getMessage());
    jsonResponse([
        'success' => false,
        'message' => 'Unable to update the application.',
    ], 500);
}
