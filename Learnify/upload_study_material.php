<?php
include "config.php";

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["success" => false, "message" => "Invalid request"]);
    exit;
}

$title = $_POST['title'] ?? '';
$subject = $_POST['subject'] ?? '';
$class_name = $_POST['class_name'] ?? '';
$uploaded_by = $_POST['uploaded_by'] ?? '';

if (!$title || !$subject || !$class_name || !$uploaded_by || !isset($_FILES['pdf'])) {
    echo json_encode(["success" => false, "message" => "Missing fields"]);
    exit;
}

$file = $_FILES['pdf'];
if (!isset($file['error']) || $file['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "File upload error"]);
    exit;
}

$maxBytes = 10 * 1024 * 1024; // 10 MB limit
if (!isset($file['size']) || $file['size'] <= 0 || $file['size'] > $maxBytes) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "File size must be between 1 byte and 10 MB"]);
    exit;
}

$ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
if ($ext !== 'pdf') {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Only PDF allowed"]);
    exit;
}

$fh = @fopen($file['tmp_name'], 'rb');
$magic = $fh ? fread($fh, 5) : '';
if ($fh) { fclose($fh); }
if ($magic !== '%PDF-') {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid PDF signature"]);
    exit;
}

if (function_exists('finfo_open')) {
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime = $finfo ? finfo_file($finfo, $file['tmp_name']) : '';
    if ($finfo) { finfo_close($finfo); }
    if ($mime !== 'application/pdf') {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Invalid MIME type"]);
        exit;
    }
}

$filename = bin2hex(random_bytes(16)) . ".pdf";
$uploadDir = "uploads/study_materials/";
$targetPath = $uploadDir . $filename;

if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "File upload failed"]);
    exit;
}

$stmt = $conn->prepare("
    INSERT INTO study_materials (title, subject, class_name, file_path, uploaded_by)
    VALUES (?, ?, ?, ?, ?)
");
$stmt->bind_param("ssssi", $title, $subject, $class_name, $targetPath, $uploaded_by);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Study material uploaded"]);
} else {
    @unlink($targetPath);
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Database error"]);
}
