<?php

declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

function getApplicationAccount(PDO $pdo, array $claims): array
{
    $uid = trim((string) ($claims['sub'] ?? $claims['user_id'] ?? ''));
    $email = strtolower(trim((string) ($claims['email'] ?? '')));

    if ($uid === '' || $email === '') {
        jsonResponse([
            'success' => false,
            'message' => 'Authenticated account information is incomplete.',
        ], 401);
    }

    $statement = $pdo->prepare(
        'SELECT id, firebase_uid, email, role, account_status
         FROM users
         WHERE firebase_uid = ?
         LIMIT 1'
    );
    $statement->execute([$uid]);
    $account = $statement->fetch();

    if (
        !$account ||
        strtolower(trim((string) $account['email'])) !== $email
    ) {
        jsonResponse([
            'success' => false,
            'message' => 'Account not found. Please sign in again.',
        ], 403);
    }

    if ($account['account_status'] === 'suspended') {
        jsonResponse([
            'success' => false,
            'message' => 'This account has been suspended.',
        ], 403);
    }

    $account['email'] = $email;

    return $account;
}

function isInternTrackAdmin(array $account): bool
{
    return $account['role'] === 'admin'
        && $account['email'] === 'nanab210706@gmail.com';
}

function isApprovedInternTrackCompany(PDO $pdo, array $account): bool
{
    if ($account['role'] !== 'company') {
        return false;
    }

    $statement = $pdo->prepare(
        "SELECT id
         FROM companies
         WHERE user_id = ?
           AND verification_status = 'approved'
         LIMIT 1"
    );
    $statement->execute([$account['id']]);

    return (bool) $statement->fetch();
}

function getInternTrackCompany(PDO $pdo, int $userId): ?array
{
    $statement = $pdo->prepare(
        'SELECT id, user_id, company_name, industry, phone, website, address,
                company_description, verification_status, verification_note,
                reviewed_by, reviewed_at
         FROM companies
         WHERE user_id = ?
         LIMIT 1'
    );
    $statement->execute([$userId]);
    $company = $statement->fetch();

    return $company ?: null;
}

function getApplicationCvDirectory(): string
{
    $documentRoot = realpath((string) ($_SERVER['DOCUMENT_ROOT'] ?? ''));

    if ($documentRoot === false) {
        throw new RuntimeException('The web document root is unavailable.');
    }

    $directory = dirname($documentRoot)
        . DIRECTORY_SEPARATOR . 'interntrack-private'
        . DIRECTORY_SEPARATOR . 'application-cvs';

    if (
        !is_dir($directory) &&
        !mkdir($directory, 0700, true) &&
        !is_dir($directory)
    ) {
        throw new RuntimeException('Unable to create private CV storage.');
    }

    return $directory;
}
