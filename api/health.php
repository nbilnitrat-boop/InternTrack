<?php

require_once __DIR__ . '/bootstrap.php';

try {
    // Test MySQL connection
    getDatabase();

    // Test Firebase Admin SDK initialization
    getFirebaseAuth();

    jsonResponse([
        'success' => true,
        'message' => 'InternTrack backend is ready.',
        'checks' => [
            'database' => 'connected',
            'firebase' => 'initialized',
        ],
    ]);

} catch (Throwable $e) {
    error_log('InternTrack health check: ' . $e->getMessage());

    jsonResponse([
        'success' => false,
        'message' => 'Backend initialization failed. Check PHP error logs.',
    ], 500);
}
