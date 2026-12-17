<?php

declare(strict_types=1);
require_once __DIR__ . '/application-common.php';

function applicationListSql(): string
{
    return 'SELECT application.id,
                   application.internship_id AS jobId,
                   internship.title AS jobTitle,
                   COALESCE(company.company_name, \'InternTrack\') AS companyName,
                   student.firebase_uid AS userId,
                   application.student_id AS studentId,
                   application.full_name AS studentName,
                   application.email AS studentEmail,
                   application.age,
                   application.education,
                   application.phone,
                   application.cover_letter AS message,
                   application.portfolio_url AS portfolio,
                   application.cv_file AS cvFile,
                   CASE WHEN application.cv_file IS NULL OR application.cv_file = \'\'
                        THEN NULL ELSE \'CV.pdf\' END AS resumeName,
                   application.status,
                   DATE(application.created_at) AS createdAt
            FROM applications AS application
            INNER JOIN users AS student ON student.id = application.student_id
            INNER JOIN internships AS internship ON internship.id = application.internship_id
            LEFT JOIN companies AS company ON company.id = internship.company_id';
}

$method = $_SERVER['REQUEST_METHOD'] ?? '';

if (!in_array($method, ['GET', 'POST'], true)) {
    jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
}

try {
    $pdo = getDatabase();
    $account = getApplicationAccount($pdo, verifyFirebaseToken());
    $isAdmin = isInternTrackAdmin($account);
    $isCompany = isApprovedInternTrackCompany($pdo, $account);

    if ($method === 'GET') {
        if ($isAdmin) {
            $statement = $pdo->query(
                applicationListSql() . ' ORDER BY application.created_at DESC'
            );
        } elseif ($isCompany && ($_GET['scope'] ?? '') !== 'mine') {
            $company = getInternTrackCompany($pdo, (int) $account['id']);

            $statement = $pdo->prepare(
                applicationListSql()
                . ' WHERE internship.company_id = ?
                   ORDER BY application.created_at DESC'
            );

            $statement->execute([(int) $company['id']]);
        } elseif (in_array($account['role'], ['student', 'company'], true)) {
            $statement = $pdo->prepare(
                applicationListSql()
                . ' WHERE application.student_id = ?
                   ORDER BY application.created_at DESC'
            );

            $statement->execute([(int) $account['id']]);
        } else {
            jsonResponse([
                'success' => false,
                'message' => 'Application access is not available for this account.',
            ], 403);
        }

        jsonResponse([
            'success' => true,
            'applications' => $statement->fetchAll(),
        ]);
    }

    if (!in_array($account['role'], ['student', 'company'], true)) {
        jsonResponse([
            'success' => false,
            'message' => 'Only student accounts can submit applications.',
        ], 403);
    }

    if (
        empty($_POST) && empty($_FILES) &&
        (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0
    ) {
        jsonResponse([
            'success' => false,
            'message' => 'The application upload exceeds the server limit.',
        ], 413);
    }

    $internshipId = filter_var(
        $_POST['jobId'] ?? $_POST['internshipId'] ?? null,
        FILTER_VALIDATE_INT
    );

    $studentName = trim((string) ($_POST['studentName'] ?? ''));
    $age = filter_var($_POST['age'] ?? null, FILTER_VALIDATE_INT);
    $phone = trim((string) ($_POST['phone'] ?? ''));
    $education = trim((string) ($_POST['education'] ?? ''));
    $coverLetter = trim((string) ($_POST['message'] ?? $_POST['coverLetter'] ?? ''));
    $portfolio = trim((string) ($_POST['portfolio'] ?? $_POST['portfolioUrl'] ?? ''));
    $portfolioScheme = strtolower((string) parse_url($portfolio, PHP_URL_SCHEME));

    if (
        !$internshipId || $internshipId < 1 ||
        $studentName === '' || strlen($studentName) > 150 ||
        $age === false || $age < 15 || $age > 100 ||
        $phone === '' || strlen($phone) > 30 ||
        $education === '' || strlen($education) > 190 ||
        $coverLetter === '' || strlen($coverLetter) > 10000 ||
        strlen($portfolio) > 255 ||
        ($portfolio !== '' && (
            !filter_var($portfolio, FILTER_VALIDATE_URL) ||
            !in_array($portfolioScheme, ['http', 'https'], true)
        ))
    ) {
        jsonResponse([
            'success' => false,
            'message' => 'Please check the application fields and try again.',
        ], 422);
    }

    $resume = $_FILES['resume'] ?? null;

    if (
        !is_array($resume) ||
        ($resume['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK ||
        !is_uploaded_file((string) ($resume['tmp_name'] ?? ''))
    ) {
        jsonResponse([
            'success' => false,
            'message' => 'Please attach your CV as a PDF file.',
        ], 422);
    }

    if ((int) $resume['size'] > 2 * 1024 * 1024) {
        jsonResponse([
            'success' => false,
            'message' => 'The CV file must be 2 MB or smaller.',
        ], 413);
    }

    $fileInfo = new finfo(FILEINFO_MIME_TYPE);

    if ($fileInfo->file((string) $resume['tmp_name']) !== 'application/pdf') {
        jsonResponse([
            'success' => false,
            'message' => 'Only PDF CV files are accepted.',
        ], 422);
    }

    // Generate a unique filename for Supabase Storage.
    $storedName = bin2hex(random_bytes(16)) . '.pdf';
    $cvUploaded = false;

    try {
        $pdo->beginTransaction();

        $internshipStatement = $pdo->prepare(
            "SELECT internship.id, internship.status, company.verification_status
             FROM internships AS internship
             LEFT JOIN companies AS company ON company.id = internship.company_id
             WHERE internship.id = ?
             FOR UPDATE"
        );

        $internshipStatement->execute([$internshipId]);
        $internship = $internshipStatement->fetch();

        if (
            !$internship ||
            $internship['status'] !== 'published' ||
            ($internship['verification_status'] !== null &&
                $internship['verification_status'] !== 'approved')
        ) {
            $pdo->rollBack();

            jsonResponse([
                'success' => false,
                'message' => 'This internship is not currently accepting applications.',
            ], 422);
        }

        $duplicate = $pdo->prepare(
            'SELECT id FROM applications
             WHERE internship_id = ? AND student_id = ?
             LIMIT 1'
        );

        $duplicate->execute([$internshipId, $account['id']]);

        if ($duplicate->fetch()) {
            $pdo->rollBack();

            jsonResponse([
                'success' => false,
                'message' => 'You have already applied for this opportunity.',
            ], 409);
        }

        // Upload the PDF to the private Supabase Storage bucket.
        uploadApplicationCv(
            (string) $resume['tmp_name'],
            $storedName
        );

        $cvUploaded = true;

        $insert = $pdo->prepare(
            "INSERT INTO applications
                (internship_id, student_id, full_name, email, phone, age,
                 education, cover_letter, cv_file, portfolio_url, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'submitted')"
        );

        $insert->execute([
            $internshipId,
            $account['id'],
            $studentName,
            $account['email'],
            $phone,
            $age,
            $education,
            $coverLetter,
            $storedName,
            $portfolio !== '' ? $portfolio : null,
        ]);

        $applicationId = (int) $pdo->lastInsertId();

        $pdo->commit();

    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }

        // Remove the uploaded file if the database insert fails.
        if ($cvUploaded) {
            try {
                deleteApplicationCv($storedName);
            } catch (Throwable $deleteError) {
                error_log(
                    'Unable to clean up uploaded CV: ' .
                    $deleteError->getMessage()
                );
            }
        }

        throw $e;
    }

    $statement = $pdo->prepare(
        applicationListSql() . ' WHERE application.id = ? LIMIT 1'
    );

    $statement->execute([$applicationId]);

    jsonResponse([
        'success' => true,
        'message' => 'Your application has been submitted.',
        'application' => $statement->fetch(),
    ], 201);

} catch (PDOException $e) {
    error_log('InternTrack application database error: ' . $e->getMessage());

    jsonResponse([
        'success' => false,
        'message' => 'Unable to process the application.',
    ], 500);

} catch (Throwable $e) {
    error_log('InternTrack application error: ' . $e->getMessage());

    jsonResponse([
        'success' => false,
        'message' => 'Unable to process the application.',
    ], 500);
}
