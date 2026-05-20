<?php
session_start();
header('Content-Type: application/json');

require_once __DIR__ . '/../../config.php';
require_once __DIR__ . '/../AuthHandler.php';

// Apply security headers
applySecurityHeaders();

// Get input
$input = json_decode(file_get_contents('php://input'), true) ?? [];
$username = trim($input['username'] ?? '');
$password = $input['password'] ?? '';
$rememberMe = (bool) ($input['rememberMe'] ?? false);

// Validate input
if (empty($username) || empty($password)) {
    http_response_code(400);
    echo json_encode([
        'ok' => false,
        'code' => 'MISSING_INPUT',
        'message' => 'Username and password are required.'
    ]);
    exit;
}

// Authenticate
$auth = new AuthHandler();
$result = $auth->authenticate($username, $password);

if ($result['success']) {
    // Set session
    $_SESSION['user'] = $result['user'];
    $_SESSION['last_activity'] = time();
    $_SESSION['ip'] = $_SERVER['REMOTE_ADDR'] ?? '';
    $_SESSION['user_agent'] = $_SERVER['HTTP_USER_AGENT'] ?? '';

    // Set session cookie with secure settings
    $cookieOptions = [
        'expires' => $rememberMe ? time() + (30 * 24 * 3600) : 0, // 30 days if remember me
        'path' => '/',
        'httponly' => SESSION_COOKIE_HTTPONLY,
        'secure' => SESSION_COOKIE_SECURE,
        'samesite' => SESSION_COOKIE_SAMESITE,
    ];
    setcookie(session_name(), session_id(), $cookieOptions);

    http_response_code(200);
    echo json_encode([
        'ok' => true,
        'user' => $result['user'],
        'message' => 'Login successful.'
    ]);
} else {
    http_response_code(401);
    echo json_encode([
        'ok' => false,
        'code' => $result['code'],
        'message' => $result['message'] ?? 'Login failed. Please try again.'
    ]);
}

