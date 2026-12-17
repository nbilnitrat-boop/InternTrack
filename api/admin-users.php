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

    $users = $pdo->query(
        'SELECT id, full_name AS fullName, email, role,
                account_status AS accountStatus, created_at AS createdAt
         FROM users
         ORDER BY created_at DESC'
    )->fetchAll();

    jsonResponse(['success' => true, 'users' => $users]);
} catch (Throwable $e) {
    error_log('InternTrack Admin user list error: ' . $e->getMessage());
    jsonResponse(['success' => false, 'message' => 'Unable to load users.'], 500);
}
