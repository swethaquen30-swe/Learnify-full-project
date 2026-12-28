<?php
include("config.php");

$data = json_decode(file_get_contents("php://input"), true);

// Validation
if (
    empty($data['title']) ||
    empty($data['message']) ||
    empty($data['send_to']) ||
    empty($data['created_by'])
) {
    echo json_encode([
        "success" => false,
        "message" => "Missing required fields"
    ]);
    exit();
}

$title = trim((string)$data['title']);
$message = trim((string)$data['message']);
$send_to = trim((string)$data['send_to']);
$created_by = (int)$data['created_by'];

if (!in_array($send_to, ['Student', 'Staff', 'Both', 'All', 'Students'], true)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid send_to audience"]);
    exit();
}

$is_scheduled = isset($data['is_scheduled']) ? (int)$data['is_scheduled'] : 0;
$scheduled_at = isset($data['scheduled_at']) ? $data['scheduled_at'] : null;

$stmt = $conn->prepare(
    "INSERT INTO announcements
     (title, message, send_to, is_scheduled, scheduled_at, created_by)
     VALUES (?, ?, ?, ?, ?, ?)"
);

$stmt->bind_param(
    "sssisi",
    $title,
    $message,
    $send_to,
    $is_scheduled,
    $scheduled_at,
    $created_by
);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Announcement sent successfully"
    ]);
} else {
    error_log("add_announcement DB error: " . $stmt->error);
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Database error"
    ]);
}

$stmt->close();
$conn->close();
?>
