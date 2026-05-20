<?php
/**
 * router_debug.php — Debug version to trace routing
 */

error_reporting(E_ALL);
ini_set('display_errors', 1);

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

file_put_contents('debug.log', "\n=== Request ===\nURI: $uri\nMETHOD: {$_SERVER['REQUEST_METHOD']}\n", FILE_APPEND);

// SSE events endpoint
if (str_starts_with($uri, '/api/events')) {
    file_put_contents('debug.log', "Routing to: events.php\n", FILE_APPEND);
    require __DIR__ . '/backend/events.php';
    exit;
}

// API endpoints → backend/index.php
if (str_starts_with($uri, '/api/')) {
    file_put_contents('debug.log', "Found /api/ prefix, stripping...\n", FILE_APPEND);
    // Strip /api prefix so routes.php sees clean paths
    $oldUri = $_SERVER['REQUEST_URI'];
    $_SERVER['REQUEST_URI'] = preg_replace('#^/api#', '', $_SERVER['REQUEST_URI']);
    file_put_contents('debug.log', "Orig: $oldUri => New: {$_SERVER['REQUEST_URI']}\n", FILE_APPEND);
    file_put_contents('debug.log', "Including backend/index.php\n", FILE_APPEND);
    require __DIR__ . '/backend/index.php';
    exit;
}

// Serve static files from frontend/ directly
$staticPath = __DIR__ . '/frontend' . $uri;
if (is_file($staticPath)) {
    file_put_contents('debug.log', "Static file found: $staticPath\n", FILE_APPEND);
    return false; // Let PHP built-in server handle it
}

// All other routes → SPA
file_put_contents('debug.log', "Defaulting to SPA\n", FILE_APPEND);
require __DIR__ . '/frontend/index.html';
