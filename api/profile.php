<?php

declare(strict_types=1);
require_once __DIR__ . '/application-common.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'PUT') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
}

$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) {
    jsonResponse(['success' => false, 'message' => 'Invalid request.'], 400);
}

$fullName = trim((string) ($input['fullName'] ?? ''));
if ($fullName === '' || strlen($fullName) > 150) {
    jsonResponse(['success' => false, 'message' => 'Enter a valid full name.'], 422);
}

try {
    $pdo = getDatabase();
    $account = getApplicationAccount($pdo, verifyFirebaseToken());
    $update = $pdo->prepare(
        'UPDATE users SET full_name = ?, updated_at = NOW() WHERE id = ?'
    );
    $update->execute([$fullName, $account['id']]);

    jsonResponse([
        'success' => true,
        'message' => 'Profile updated.',
        'fullName' => $fullName,
    ]);
} catch (Throwable $e) {
    error_log('InternTrack profile update error: ' . $e->getMessage());
    jsonResponse(['success' => false, 'message' => 'Unable to update profile.'], 500);
}
