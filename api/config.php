<?php

$databaseUrl = getenv('DATABASE_URL');

if (!$databaseUrl) {
    throw new RuntimeException('DATABASE_URL is not configured.');
}

$db = parse_url($databaseUrl);

if ($db === false) {
    throw new RuntimeException('Invalid DATABASE_URL.');
}

$firebaseBase64 = getenv('FIREBASE_SERVICE_ACCOUNT_BASE64');

if (!$firebaseBase64) {
    throw new RuntimeException('Firebase service account is not configured.');
}

$firebaseJson = base64_decode($firebaseBase64, true);
$firebaseAccount = json_decode($firebaseJson, true);

if (!is_array($firebaseAccount)) {
    throw new RuntimeException('Invalid Firebase service account JSON.');
}

return [
    'database' => [
        'host' => $db['host'],
        'port' => $db['port'] ?? 3306,
        'name' => ltrim($db['path'], '/'),
        'username' => rawurldecode($db['user']),
        'password' => rawurldecode($db['pass']),
        'charset' => 'utf8mb4',
    ],

    'firebase' => [
        'project_id' => 'interntrack-3e8f7',
        'service_account' => $firebaseAccount,
    ],
];
