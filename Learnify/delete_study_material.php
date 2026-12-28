<?php
header("Content-Type: application/json");
include "config.php";

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Method not allowed"]);
    exit;
}

// Accept POST with material id
$data = $_POST;
$material_id = isset($data['material_id']) ? intval($data['material_id']) : 0;

if ($material_id <= 0) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid material id"]);
    exit;
}

// Fetch file path to delete file
$stmt = $conn->prepare("SELECT file_path FROM study_materials WHERE id = ?");
$stmt->bind_param("i", $material_id);
$stmt->execute();
$result = $stmt->get_result();
if ($result->num_rows === 0) {
    $stmt->close();
    $conn->close();
    echo json_encode(["success" => false, "message" => "Material not found"]);
    exit;
}
$row = $result->fetch_assoc();
$file_path = $row['file_path'];
$stmt->close();

// Delete DB record
$del = $conn->prepare("DELETE FROM study_materials WHERE id = ?");
$del->bind_param("i", $material_id);
$ok = $del->execute();
$del->close();

$removedFile = false;
if ($ok) {
    // Strictly confine deletion inside uploads/study_materials/ to prevent path traversal
    $baseDir = realpath(__DIR__ . '/uploads/study_materials');
    if (!empty($file_path) && $baseDir !== false) {
        $candidate = str_starts_with($file_path, DIRECTORY_SEPARATOR) || preg_match('/^[A-Za-z]:[\\\\\\/]/', $file_path)
            ? $file_path
            : __DIR__ . '/' . ltrim($file_path, '/\\');
        $resolved = realpath($candidate);
        $basePrefix = rtrim($baseDir, '/\\') . DIRECTORY_SEPARATOR;
        if ($resolved !== false && str_starts_with($resolved, $basePrefix) && is_file($resolved)) {
            $removedFile = @unlink($resolved);
        } else {
            error_log("delete_study_material.php blocked unsafe file_path deletion for material_id=" . $material_id);
        }
    }
    echo json_encode(["success" => true, "message" => "Material deleted", "file_removed" => $removedFile]);
} else {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Failed to delete material"]);
}

$conn->close();