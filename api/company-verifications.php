<?php

declare(strict_types=1);
require_once __DIR__ . '/application-common.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
}

try {
    $pdo = getDatabase();
    $admin = getApplicationAccount($pdo, verifyFirebaseToken());
    if (!isInternTrackAdmin($admin)) {
        jsonResponse(['success' => false, 'message' => 'Admin access required.'], 403);
    }

    $rows = $pdo->query(
        'SELECT company.id, company.user_id, company.company_name,
                company.industry, company.phone, company.website,
                company.address, company.company_description,
                company.verification_status, company.verification_note,
                company.reviewed_by, company.reviewed_at, company.created_at,
                applicant.full_name AS applicant_name,
                applicant.email AS account_email
         FROM companies AS company
         INNER JOIN users AS applicant ON applicant.id = company.user_id
         ORDER BY
           CASE company.verification_status WHEN \'pending\' THEN 0 ELSE 1 END,
           company.created_at DESC'
    )->fetchAll();

    jsonResponse(['success' => true, 'verifications' => $rows]);
} catch (Throwable $e) {
    error_log('InternTrack company list error: ' . $e->getMessage());
    jsonResponse([
        'success' => false,
        'message' => 'Unable to load company registrations.',
    ], 500);
}
