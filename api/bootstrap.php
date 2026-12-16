<?php

declare(strict_types=1);

use Kreait\Firebase\Factory;

// Load configuration
$config = require __DIR__ . '/config.php';

// Load Composer autoloader
require_once dirname(__DIR__) . '/vendor/autoload.php';

/**
 * Send JSON response and stop execution.
 */
function jsonResponse(
    array $data,
    int $statusCode = 200
): never {
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Connect to MySQL using PDO.
 */
function getDatabase(): PDO
{
    global $config;

    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $db = $config['database'];

    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=%s',
        $db['host'],
        $db['port'] ?? 3306,
        $db['name'],
        $db['charset']
    );

    $pdo = new PDO(
        $dsn,
        $db['username'],
        $db['password'],
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]
    );

    return $pdo;
}

/**
 * Initialize Firebase Admin SDK.
 */
function getFirebaseAuth()
{
    global $config;

    static $auth = null;

    if ($auth !== null) {
        return $auth;
    }

    $firebase = $config['firebase'];

    $factory = (new Factory())
        ->withServiceAccount($firebase['service_account']);

    $auth = $factory->createAuth();

    return $auth;
}

/**
 * Verify Firebase ID Token from Authorization header.
 */
function verifyFirebaseToken(): array
{
    $headers = function_exists('getallheaders')
        ? getallheaders()
        : [];

    $authorization = $headers['Authorization']
        ?? $headers['authorization']
        ?? '';

    if (!preg_match('/^Bearer\s+(.+)$/i', $authorization, $matches)) {
        jsonResponse([
            'success' => false,
            'message' => 'Authorization token is required.',
        ], 401);
    }

    try {
        $verifiedToken = getFirebaseAuth()
            ->verifyIdToken($matches[1]);

        return $verifiedToken->claims()->all();
    } catch (Throwable $e) {
        error_log('Firebase token verification failed: ' . $e->getMessage());

        jsonResponse([
            'success' => false,
            'message' => 'Invalid or expired Firebase token.',
        ], 401);
    }
}
