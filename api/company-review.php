<?php

declare(strict_types=1);
require_once __DIR__ . '/application-common.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
}

$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) {
    jsonResponse(['success' => false, 'message' => 'Invalid review request.'], 400);
}

$companyId = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);
$decision = (string) ($input['decision'] ?? '');
$note = trim((string) ($input['note'] ?? ''));
if (
    !$companyId || $companyId < 1 ||
    !in_array($decision, ['approved', 'rejected'], true) ||
    strlen($note) > 5000
) {
    jsonResponse(['success' => false, 'message' => 'Invalid review request.'], 422);
}

try {
    $pdo = getDatabase();
    $admin = getApplicationAccount($pdo, verifyFirebaseToken());
    if (!isInternTrackAdmin($admin)) {
        jsonResponse(['success' => false, 'message' => 'Admin access required.'], 403);
    }

    $pdo->beginTransaction();
    $statement = $pdo->prepare(
        'SELECT id, user_id, verification_status
         FROM companies WHERE id = ? FOR UPDATE'
    );
    $statement->execute([$companyId]);
    $company = $statement->fetch();

    if (!$company) {
        $pdo->rollBack();
        jsonResponse(['success' => false, 'message' => 'Company not found.'], 404);
    }
    if ($company['verification_status'] !== 'pending') {
        $pdo->rollBack();
        jsonResponse([
            'success' => false,
            'message' => 'This company registration has already been reviewed.',
        ], 409);
    }

    $updateCompany = $pdo->prepare(
        'UPDATE companies
         SET verification_status = ?, verification_note = ?,
             reviewed_by = ?, reviewed_at = NOW(), updated_at = NOW()
         WHERE id = ?'
    );
    $updateCompany->execute([
        $decision,
        $note !== '' ? $note : null,
        $admin['id'],
        $companyId,
    ]);

    $updateUser = $pdo->prepare(
        'UPDATE users SET role = ?, updated_at = NOW() WHERE id = ?'
    );
    $updateUser->execute([
        $decision === 'approved' ? 'company' : 'student',
        $company['user_id'],
    ]);

    $pdo->commit();
    jsonResponse([
        'success' => true,
        'status' => $decision,
        'message' => $decision === 'approved'
            ? 'Company approved. Sign in again to refresh Company access.'
            : 'Company registration rejected. The account remains a Student.',
    ]);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('InternTrack company review error: ' . $e->getMessage());
    jsonResponse(['success' => false, 'message' => 'Unable to save company review.'], 500);
}
