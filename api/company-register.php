<?php

declare(strict_types=1);
require_once __DIR__ . '/application-common.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
}

try {
    $pdo = getDatabase();
    $account = getApplicationAccount($pdo, verifyFirebaseToken());
    if (!in_array($account['role'], ['student', 'company'], true)) {
        jsonResponse([
            'success' => false,
            'message' => 'Company registration is available to student accounts.',
        ], 403);
    }

    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        jsonResponse(['success' => false, 'message' => 'Invalid request.'], 400);
    }

    $companyName = trim((string) ($input['companyName'] ?? ''));
    $industry = trim((string) ($input['industry'] ?? ''));
    $phone = trim((string) ($input['phone'] ?? ''));
    $website = trim((string) ($input['website'] ?? ''));
    $address = trim((string) ($input['address'] ?? ''));
    $description = trim((string) ($input['description'] ?? ''));
    $websiteScheme = strtolower((string) parse_url($website, PHP_URL_SCHEME));

    if (
        $companyName === '' || strlen($companyName) > 180 ||
        $industry === '' || strlen($industry) > 120 ||
        $phone === '' || strlen($phone) > 30 ||
        strlen($website) > 255 ||
        ($website !== '' && (
            !filter_var($website, FILTER_VALIDATE_URL) ||
            !in_array($websiteScheme, ['http', 'https'], true)
        )) ||
        $address === '' ||
        strlen($address) > 10000 ||
        $description === '' ||
        strlen($description) > 10000
    ) {
        jsonResponse([
            'success' => false,
            'message' => 'Please complete valid company details.',
        ], 422);
    }

    $pdo->beginTransaction();
    $existing = getInternTrackCompany($pdo, (int) $account['id']);

    if ($existing && $existing['verification_status'] === 'pending') {
        $pdo->rollBack();
        jsonResponse([
            'success' => false,
            'message' => 'A company registration is already awaiting Admin review.',
        ], 409);
    }
    if ($existing && $existing['verification_status'] === 'approved') {
        $pdo->rollBack();
        jsonResponse([
            'success' => false,
            'message' => 'This account already has an approved Company profile.',
        ], 409);
    }

    if ($existing) {
        $save = $pdo->prepare(
            "UPDATE companies
             SET company_name = ?, industry = ?, phone = ?, website = ?,
                 address = ?, company_description = ?,
                 verification_status = 'pending', verification_note = NULL,
                 reviewed_by = NULL, reviewed_at = NULL, updated_at = NOW()
             WHERE user_id = ?"
        );
        $save->execute([
            $companyName,
            $industry,
            $phone,
            $website !== '' ? $website : null,
            $address !== '' ? $address : null,
            $description !== '' ? $description : null,
            $account['id'],
        ]);
    } else {
        $save = $pdo->prepare(
            "INSERT INTO companies
                (user_id, company_name, industry, phone, website, address,
                 company_description, verification_status)
             VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')"
        );
        $save->execute([
            $account['id'],
            $companyName,
            $industry,
            $phone,
            $website !== '' ? $website : null,
            $address !== '' ? $address : null,
            $description !== '' ? $description : null,
        ]);
    }

    $roleUpdate = $pdo->prepare(
        "UPDATE users SET role = 'student', updated_at = NOW() WHERE id = ?"
    );
    $roleUpdate->execute([$account['id']]);
    $pdo->commit();

    jsonResponse([
        'success' => true,
        'status' => 'pending',
        'message' => 'Company registration submitted. You can continue using Student features while Admin reviews it.',
    ], 201);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('InternTrack company registration error: ' . $e->getMessage());
    jsonResponse([
        'success' => false,
        'message' => 'Unable to submit company registration.',
    ], 500);
}
