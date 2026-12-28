<?php
if (php_sapi_name() !== 'cli') {
    http_response_code(403);
    header("Content-Type: application/json");
    echo json_encode([
        "success" => false,
        "message" => "Forbidden: CLI execution only"
    ]);
    exit;
}

include __DIR__ . "/config.php";

$sql = "SELECT id, role, full_name, email, phone, gender, date_of_joining, class_name, subject FROM users";
$result = $conn->query($sql);

if ($result && $result->num_rows > 0) {
    $rows = [];
    while ($row = $result->fetch_assoc()) {
        $rows[] = $row;
    }
    echo json_encode(["success" => true, "count" => count($rows), "users" => $rows], JSON_PRETTY_PRINT) . PHP_EOL;
} else {
    echo json_encode(["success" => true, "count" => 0, "users" => []]) . PHP_EOL;
}

$conn->close();
?>
