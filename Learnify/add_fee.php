<?php
include("config.php");

$data = json_decode(file_get_contents("php://input"), true);

if (
    empty($data['student_name']) ||
    empty($data['total_amount']) ||
    !isset($data['pending_amount'])
) {
    echo json_encode([
        "success" => false,
        "message" => "Missing required fields"
    ]);
    exit();
}

$student_name = trim((string)$data['student_name']);
if (!is_numeric($data['total_amount']) || !is_numeric($data['pending_amount'])) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Fee amounts must be numeric"]);
    exit();
}
$total_amount = (float)$data['total_amount'];
$pending_amount = (float)$data['pending_amount'];

if ($total_amount <= 0 || !is_finite($total_amount) || $pending_amount < 0 || !is_finite($pending_amount) || $pending_amount > $total_amount) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid fee amounts: total must be > 0 and 0 <= pending <= total"]);
    exit();
}

$status = ($pending_amount == 0) ? "Paid" : "Pending";

$stmt = $conn->prepare(
    "INSERT INTO fees (student_name, total_amount, pending_amount, status)
     VALUES (?, ?, ?, ?)"
);

$stmt->bind_param(
    "sdds",
    $student_name,
    $total_amount,
    $pending_amount,
    $status
);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Fee added successfully"
    ]);
} else {
    error_log("add_fee DB error: " . $stmt->error);
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Database error"
    ]);
}

$stmt->close();
$conn->close();
?>
