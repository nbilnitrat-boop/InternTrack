<?php

require_once __DIR__ . '/bootstrap.php';

/**
 * Supabase Storage configuration.
 * Uses the service role key stored in EthioDeploy environment variables.
 */
function getSupabaseStorageConfig(): array
{
    $supabaseUrl = rtrim(
        trim((string) getenv('SUPABASE_URL')),
        '/'
    );

    $serviceRoleKey = trim(
        (string) getenv('SUPABASE_SERVICE_ROLE_KEY')
    );

    if ($supabaseUrl === '' || $serviceRoleKey === '') {
        throw new RuntimeException(
            'Supabase Storage configuration is missing.'
        );
    }

    return [
        'url' => $supabaseUrl,
        'key' => $serviceRoleKey,
        'bucket' => 'application-cvs',
    ];
}

/**
 * Send a request to the private Supabase Storage bucket.
 */
function supabaseStorageRequest(
    string $method,
    string $storedName,
    ?string $body = null
): string {
    if (!preg_match('/^[a-f0-9]{32}\.pdf$/', $storedName)) {
        throw new RuntimeException('Invalid CV filename.');
    }

    if (!function_exists('curl_init')) {
        throw new RuntimeException(
            'PHP cURL extension is unavailable.'
        );
    }

    $config = getSupabaseStorageConfig();

    $url = $config['url']
        . '/storage/v1/object/'
        . rawurlencode($config['bucket'])
        . '/'
        . rawurlencode($storedName);

    $headers = [
        'Authorization: Bearer ' . $config['key'],
        'apikey: ' . $config['key'],
    ];

    if ($method === 'POST') {
        $headers[] = 'Content-Type: application/pdf';
        $headers[] = 'x-upsert: false';
    }

    $curl = curl_init($url);

    if ($curl === false) {
        throw new RuntimeException(
            'Unable to initialize Supabase Storage request.'
        );
    }

    curl_setopt_array($curl, [
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 15,
        CURLOPT_TIMEOUT => 60,
    ]);

    if ($body !== null) {
        curl_setopt($curl, CURLOPT_POSTFIELDS, $body);
    }

    $response = curl_exec($curl);
    $httpCode = (int) curl_getinfo($curl, CURLINFO_HTTP_CODE);
    $curlError = curl_error($curl);

    curl_close($curl);

    if ($response === false) {
        error_log('Supabase Storage connection error: ' . $curlError);

        throw new RuntimeException(
            'Unable to connect to Supabase Storage.'
        );
    }

    if ($httpCode < 200 || $httpCode >= 300) {
        error_log(
            'Supabase Storage request failed. HTTP status: ' . $httpCode
            . '. Response: ' . substr((string) $response, 0, 1000)
        );

        throw new RuntimeException(
            'Supabase Storage request failed with HTTP status '
            . $httpCode . '.'
        );
    }

    return (string) $response;
}

/**
 * Upload a PDF CV to the private Supabase bucket.
 */
function uploadApplicationCv(
    string $temporaryPath,
    string $storedName
): void {
    if (!is_file($temporaryPath) || !is_readable($temporaryPath)) {
        throw new RuntimeException(
            'The uploaded CV temporary file is unavailable.'
        );
    }

    $pdfContent = file_get_contents($temporaryPath);

    if ($pdfContent === false) {
        throw new RuntimeException(
            'Unable to read the uploaded CV.'
        );
    }

    supabaseStorageRequest(
        'POST',
        $storedName,
        $pdfContent
    );
}

/**
 * Download a PDF CV from the private Supabase bucket.
 */
function downloadApplicationCv(string $storedName): string
{
    return supabaseStorageRequest(
        'GET',
        $storedName
    );
}

/**
 * Delete a PDF CV from the private Supabase bucket.
 */
function deleteApplicationCv(string $storedName): void
{
    supabaseStorageRequest(
        'DELETE',
        $storedName
    );
}

/**
 * Retrieve the authenticated InternTrack account.
 */
function getApplicationAccount(PDO $pdo, array $claims): array
{
    $uid = trim(
        (string) ($claims['sub'] ?? $claims['user_id'] ?? '')
    );

    $email = strtolower(
        trim((string) ($claims['email'] ?? ''))
    );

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

/**
 * Check whether the account is the designated InternTrack admin.
 */
function isInternTrackAdmin(array $account): bool
{
    $adminEmails = [
        'nanab210706@gmail.com',
        'rinrin70@gmail.com',
    ];

    return $account['role'] === 'admin'
        && in_array(
            strtolower(trim($account['email'])),
            $adminEmails,
            true
        );
}
{
    return $account['role'] === 'admin'
        && $account['email'] === 'nanab210706@gmail.com';
}

/**
 * Check whether the company account has been approved.
 */
function isApprovedInternTrackCompany(
    PDO $pdo,
    array $account
): bool {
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

/**
 * Retrieve company information for a user.
 */
function getInternTrackCompany(
    PDO $pdo,
    int $userId
): ?array {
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
