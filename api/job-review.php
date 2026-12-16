<?php

declare(strict_types=1);

require_once __DIR__ . '/application-common.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    jsonResponse([
        'success' => false,
        'message' => 'Method not allowed.',
    ], 405);
}

$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) {
    jsonResponse([
        'success' => false,
        'message' => 'Invalid request.',
    ], 400);
}

$jobId = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);
$decision = (string) ($input['decision'] ?? '');

if (
    !$jobId || $jobId < 1 ||
    !in_array($decision, ['approved', 'rejected'], true)
) {
    jsonResponse([
        'success' => false,
        'message' => 'Invalid internship review request.',
    ], 422);
}

try {
    $pdo = getDatabase();
    $account = getApplicationAccount($pdo, verifyFirebaseToken());

    if (!isInternTrackAdmin($account)) {
        jsonResponse([
            'success' => false,
            'message' => 'Admin access required.',
        ], 403);
    }

    $status = $decision === 'approved' ? 'published' : 'rejected';
    $statement = $pdo->prepare(
        'UPDATE internships SET status = ? WHERE id = ? AND status = \'pending\''
    );
    $statement->execute([$status, $jobId]);

    if ($statement->rowCount() === 0) {
        $exists = $pdo->prepare('SELECT id, status FROM internships WHERE id = ? LIMIT 1');
        $exists->execute([$jobId]);
        $internship = $exists->fetch();
        if (!$internship) {
            jsonResponse([
                'success' => false,
                'message' => 'Internship not found.',
            ], 404);
        }
        jsonResponse([
            'success' => false,
            'message' => 'Only pending internships can be reviewed.',
        ], 409);
    }

    jsonResponse([
        'success' => true,
        'message' => $decision === 'approved'
            ? 'Internship approved and published to Opportunities.'
            : 'Internship rejected and hidden from students.',
    ]);
} catch (Throwable $e) {
    error_log('InternTrack internship review error: ' . $e->getMessage());
    jsonResponse([
        'success' => false,
        'message' => 'Unable to save internship review.',
    ], 500);
}
