<?php
// Enable error reporting
ini_set('display_errors', 1);
error_reporting(E_ALL);

// CORS headers for frontend communication
header('Access-Control-Allow-Origin: http://localhost:5174');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/../src/config/Config.php';
use App\Config\Config;

Config::init();

// Route the request
require_once __DIR__ . '/../routes.php';
?>
