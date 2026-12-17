<?php

declare(strict_types=1);

require_once __DIR__ . '/application-common.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    jsonResponse([
        'success' => false,
        'message' => 'Method not allowed.',
    ], 405);
}

try {
    $applicationId = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT);
    if (!$applicationId || $applicationId < 1) {
        jsonResponse([
            'success' => false,
            'message' => 'Invalid application.',
        ], 422);
    }

    $pdo = getDatabase();
    $account = getApplicationAccount($pdo, verifyFirebaseToken());
    $isAdmin = isInternTrackAdmin($account);
    $isCompany = isApprovedInternTrackCompany($pdo, $account);

    $statement = $pdo->prepare(
        'SELECT application.student_id, application.cv_file,
                internship.company_id, company.user_id AS company_user_id
         FROM applications AS application
         INNER JOIN internships AS internship
           ON internship.id = application.internship_id
         LEFT JOIN companies AS company
           ON company.id = internship.company_id
         WHERE application.id = ?
         LIMIT 1'
    );
    $statement->execute([$applicationId]);
    $application = $statement->fetch();

    if (!$application) {
        jsonResponse([
            'success' => false,
            'message' => 'Application not found.',
        ], 404);
    }

    $isApplicant = (int) $application['student_id'] === (int) $account['id'];
    $isApplicationCompany = $isCompany
        && (int) $application['company_user_id'] === (int) $account['id'];

    if (!$isAdmin && !$isApplicant && !$isApplicationCompany) {
        jsonResponse([
            'success' => false,
            'message' => 'You do not have permission to access this CV.',
        ], 403);
    }

    $storedName = (string) $application['cv_file'];
    if (!preg_match('/^[a-f0-9]{32}\.pdf$/', $storedName)) {
        throw new RuntimeException('The stored CV reference is invalid.');
    }

    $path = getApplicationCvDirectory() . DIRECTORY_SEPARATOR . $storedName;
    if (!is_file($path) || !is_readable($path)) {
        jsonResponse([
            'success' => false,
            'message' => 'The CV file is unavailable.',
        ], 404);
    }

    header('Content-Type: application/pdf');
    header('Content-Disposition: attachment; filename="CV.pdf"');
    header('Content-Length: ' . (string) filesize($path));
    header('Cache-Control: private, no-store');
    header('X-Content-Type-Options: nosniff');
    readfile($path);
    exit;
} catch (Throwable $e) {
    error_log('InternTrack CV download error: ' . $e->getMessage());
    jsonResponse([
        'success' => false,
        'message' => 'Unable to download the CV.',
    ], 500);
}
