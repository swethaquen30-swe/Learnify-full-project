<?php
include("config.php");

$data = json_decode(file_get_contents("php://input"), true);

if (
    empty($data['title']) ||
    empty($data['event_date']) ||
    empty($data['type']) ||
    empty($data['created_by'])
) {
    echo json_encode([
        "success" => false,
        "message" => "Missing required fields"
    ]);
    exit();
}

$title = trim((string)$data['title']);
$description = trim((string)($data['description'] ?? ""));
$event_date = trim((string)$data['event_date']);
$type = trim((string)$data['type']);
$created_by = (int)$data['created_by'];

if (!in_array($type, ['Event', 'Holiday'], true)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid event type (allowed: Event, Holiday)"]);
    exit();
}
$dt = DateTime::createFromFormat('Y-m-d', $event_date);
if (!$dt || $dt->format('Y-m-d') !== $event_date) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid event_date format (expected YYYY-MM-DD)"]);
    exit();
}

$stmt = $conn->prepare(
    "INSERT INTO events_holidays (title, description, event_date, type, created_by)
     VALUES (?, ?, ?, ?, ?)"
);

$stmt->bind_param(
    "ssssi",
    $title,
    $description,
    $event_date,
    $type,
    $created_by
);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Event added successfully"
    ]);
} else {
    error_log("add_event DB error: " . $stmt->error);
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Database error"
    ]);
}

$stmt->close();
$conn->close();
?>
