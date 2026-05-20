<?php
session_start();
header('Content-Type: application/json');

require_once __DIR__ . '/../../config.php';
require_once __DIR__ . '/../AuthHandler.php';

applySecurityHeaders();

$auth = new AuthHandler();
$status = $auth->checkSession();

echo json_encode($status);
