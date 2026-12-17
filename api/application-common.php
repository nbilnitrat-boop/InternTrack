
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
        "SELECT id FROM companies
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

/**
 * Supabase private CV storage helpers.
 */
function supabaseStorageRequest(
    string $method,
    string $storedName,
    ?string $body = null
): string {
    $supabaseUrl = rtrim((string) getenv('SUPABASE_URL'), '/');
    $secretKey = (string) getenv('SUPABASE_SERVICE_ROLE_KEY');

    if ($supabaseUrl === '' || $secretKey === '') {
        throw new RuntimeException('Supabase storage configuration is missing.');
    }

    if (!preg_match('/^[a-f0-9]{32}\.pdf$/', $storedName)) {
        throw new RuntimeException('Invalid CV storage reference.');
    }

    if (!function_exists('curl_init')) {
        throw new RuntimeException('PHP cURL extension is unavailable.');
    }

    $url = $supabaseUrl
        . '/storage/v1/object/application-cvs/'
        . rawurlencode($storedName);

    $headers = [
        'Authorization: Bearer ' . $secretKey,
        'apikey: ' . $secretKey,
    ];

    if ($method === 'POST') {
        $headers[] = 'Content-Type: application/pdf';
        $headers[] = 'x-upsert: false';
    }

    $curl = curl_init($url);

    curl_setopt_array($curl, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_TIMEOUT => 60,
    ]);

    if ($body !== null) {
        curl_setopt($curl, CURLOPT_POSTFIELDS, $body);
    }

    $response = curl_exec($curl);
    $status = (int) curl_getinfo($curl, CURLINFO_HTTP_CODE);
    $error = curl_error($curl);

    curl_close($curl);

    if ($response === false || $status < 200 || $status >= 300) {
        error_log('Supabase Storage request failed. HTTP: ' . $status . ' ' . $error);
        throw new RuntimeException('Supabase CV storage request failed.');
    }

    return (string) $response;
}

function uploadApplicationCv(string $temporaryPath, string $storedName): void
{
    $content = file_get_contents($temporaryPath);

    if ($content === false) {
        throw new RuntimeException('Unable to read uploaded CV.');
    }

    supabaseStorageRequest('POST', $storedName, $content);
}

function downloadApplicationCv(string $storedName): string
{
    return supabaseStorageRequest('GET', $storedName);
}

function deleteApplicationCv(string $storedName): void
{
    supabaseStorageRequest('DELETE', $storedName);
}
