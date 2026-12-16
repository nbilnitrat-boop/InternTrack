<?php

$databaseUrl = getenv('DATABASE_URL');

if (!$databaseUrl) {
    throw new RuntimeException('DATABASE_URL is not configured.');
}

$db = parse_url($databaseUrl);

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
    'service_account' => json_decode(
        base64_decode(getenv('FIREBASE_SERVICE_ACCOUNT_BASE64')),
        true
    ),
],
