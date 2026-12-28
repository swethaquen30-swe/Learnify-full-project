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

$email = getenv('LEARNIFY_ADMIN_EMAIL') ?: "admin@learnify.com";
$password = getenv('LEARNIFY_ADMIN_NEW_PASSWORD');

if ($password === false || strlen($password) < 8) {
    fwrite(STDERR, "ERROR: Set LEARNIFY_ADMIN_NEW_PASSWORD (minimum 8 characters) before running this CLI tool.\n");
    exit(1);
}

$hashed_password = password_hash($password, PASSWORD_BCRYPT);

$stmt = $conn->prepare("UPDATE users SET password = ? WHERE email = ?");
$stmt->bind_param("ss", $hashed_password, $email);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Admin password updated successfully"
    ]) . PHP_EOL;
} else {
    error_log("update_admin_password.php failed: " . $stmt->error);
    echo json_encode([
        "success" => false,
        "message" => "Failed to update password"
    ]) . PHP_EOL;
}
$stmt->close();
$conn->close();
?>
