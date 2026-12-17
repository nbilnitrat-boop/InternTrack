<?php

declare(strict_types=1);
require_once __DIR__ . '/application-common.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
}

try {
    $claims = verifyFirebaseToken();
    $firebaseUid = trim((string) ($claims['sub'] ?? $claims['user_id'] ?? ''));
    $email = strtolower(trim((string) ($claims['email'] ?? '')));
    $fullName = trim((string) ($claims['name'] ?? ''));

    if ($firebaseUid === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonResponse([
            'success' => false,
            'message' => 'Firebase account information is incomplete.',
        ], 400);
    }

    if ($fullName === '') {
        $fullName = explode('@', $email)[0];
    }
    $fullName = substr($fullName, 0, 150);

    $pdo = getDatabase();
    $pdo->beginTransaction();

    $find = $pdo->prepare(
        'SELECT id, firebase_uid, full_name, email, role, account_status
         FROM users
         WHERE firebase_uid = ?
         LIMIT 1
         FOR UPDATE'
    );
    $find->execute([$firebaseUid]);
    $account = $find->fetch();

    if (!$account) {
        $find = $pdo->prepare(
            'SELECT id, firebase_uid, full_name, email, role, account_status
             FROM users
             WHERE email = ?
             LIMIT 1
             FOR UPDATE'
        );
        $find->execute([$email]);
        $account = $find->fetch();

        if ($account && $account['firebase_uid'] !== '') {
            throw new RuntimeException(
                'This email is already linked to another Firebase account.'
            );
        }

        if ($account) {
            $link = $pdo->prepare(
                'UPDATE users SET firebase_uid = ? WHERE id = ?'
            );
            $link->execute([$firebaseUid, $account['id']]);
        } else {
            $insert = $pdo->prepare(
                "INSERT INTO users
                    (firebase_uid, full_name, email, role, account_status)
                 VALUES (?, ?, ?, 'student', 'active')"
            );
            $insert->execute([$firebaseUid, $fullName, $email]);
            $accountId = (int) $pdo->lastInsertId();

            $find = $pdo->prepare(
                'SELECT id, firebase_uid, full_name, email, role, account_status
                 FROM users WHERE id = ? LIMIT 1'
            );
            $find->execute([$accountId]);
            $account = $find->fetch();
        }
    }

    if (!$account) {
        throw new RuntimeException('Unable to create or locate the account.');
    }
    if ($account['account_status'] === 'suspended') {
        $pdo->rollBack();
        jsonResponse([
            'success' => false,
            'message' => 'This account has been suspended.',
        ], 403);
    }

    $company = getInternTrackCompany($pdo, (int) $account['id']);
    $emailIsAdmin = $email === 'nanab210706@gmail.com';
    $role = $emailIsAdmin
        ? 'admin'
        : (
            $company && $company['verification_status'] === 'approved'
                ? 'company'
                : 'student'
        );

    $update = $pdo->prepare(
        'UPDATE users SET email = ?, role = ?, updated_at = NOW() WHERE id = ?'
    );
    $update->execute([$email, $role, $account['id']]);

    $result = $pdo->prepare(
        'SELECT id, firebase_uid, full_name, email, role, account_status
         FROM users WHERE id = ? LIMIT 1'
    );
    $result->execute([$account['id']]);
    $account = $result->fetch();
    $account['company_id'] = isset($company['id']) ? (int) $company['id'] : null;
    $account['company_name'] = $company['company_name'] ?? '';
    $account['company_industry'] = $company['industry'] ?? '';
    $account['verification_status'] = $company['verification_status'] ?? null;
    $account['verification_note'] = $company['verification_note'] ?? null;

    $pdo->commit();
    jsonResponse([
        'success' => true,
        'message' => 'User synchronized successfully.',
        'user' => $account,
    ]);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('InternTrack Auth Sync Error: ' . $e->getMessage());
    jsonResponse([
        'success' => false,
        'message' => 'Authentication synchronization failed.',
    ], 500);
}
