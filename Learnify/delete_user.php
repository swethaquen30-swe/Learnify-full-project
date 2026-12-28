<?php
include("config.php");

$data = json_decode(file_get_contents("php://input"), true);

if (empty($data['id'])) {
    echo json_encode(["success" => false, "message" => "User ID required"]);
    exit();
}

$uid = (int)$data['id'];
$roleChk = $conn->prepare("SELECT role FROM users WHERE id = ?");
$roleChk->bind_param("i", $uid);
$roleChk->execute();
$roleRes = $roleChk->get_result()->fetch_assoc();
$roleChk->close();

if ($roleRes && strcasecmp($roleRes['role'], 'Admin') === 0) {
    $cntRes = $conn->query("SELECT COUNT(*) AS cnt FROM users WHERE LOWER(role) = 'admin'");
    $cntRow = $cntRes ? $cntRes->fetch_assoc() : ['cnt' => 0];
    if ((int)$cntRow['cnt'] <= 1) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Cannot delete the last Admin account"]);
        $conn->close();
        exit();
    }
}

$stmt = $conn->prepare("DELETE FROM users WHERE id = ?");
$stmt->bind_param("i", $uid);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "User deleted"]);
} else {
    error_log("delete_user DB error: " . $stmt->error);
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Database error"]);
}

$stmt->close();
$conn->close();
?>
