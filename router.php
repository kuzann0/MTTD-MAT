<?php
/**
 * router.php — PHP built-in server router
 * Usage: php -S localhost:8080 router.php
 */

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

// SSE events endpoint
if (str_starts_with($uri, '/api/events')) {
    require __DIR__ . '/backend/events.php';
    exit;
}

// API endpoints → backend/index.php
if (str_starts_with($uri, '/api/')) {
    // Strip /api prefix so routes.php sees clean paths
    $_SERVER['REQUEST_URI'] = preg_replace('#^/api#', '', $_SERVER['REQUEST_URI']);
    require __DIR__ . '/backend/index.php';
    exit;
}

// Serve static files from frontend/ directly
$staticPath = __DIR__ . '/frontend' . $uri;
if (is_file($staticPath)) {
    return false; // Let PHP built-in server handle it
}

// All other routes → SPA
require __DIR__ . '/frontend/index.html';
