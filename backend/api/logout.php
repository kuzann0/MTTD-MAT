<?php
session_start();
header('Content-Type: application/json');

require_once __DIR__ . '/../../config.php';
require_once __DIR__ . '/../AuthHandler.php';

applySecurityHeaders();

$auth = new AuthHandler();
$result = $auth->logout();

http_response_code(200);
echo json_encode($result);
