<?php
// backend/api/login.php
header('Content-Type: application/json');
session_start();

// Include your existing authentication handler
require_once __DIR__ . '/../../AuthHandler.php';

$input = json_decode(file_get_contents('php://input'), true);
$username = trim($input['username'] ?? '');
$password = $input['password'] ?? '';

$auth = new AuthHandler();   // assuming AuthHandler has a method authenticate($username, $password)
$result = $auth->authenticate($username, $password);

if ($result['success']) {
    $_SESSION['user'] = $result['user'];   // store user data (name, role, etc.)
    echo json_encode(['ok' => true, 'user' => $result['user']]);
} else {
    http_response_code(401);
    echo json_encode(['ok' => false, 'code' => $result['code']]);
}