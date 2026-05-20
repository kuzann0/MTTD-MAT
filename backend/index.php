<?php
/**
 * DocTrack - Main Entry Point
 * PHP 8+ flat-file document tracking system
 */

declare(strict_types=1);

// Start session
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// CORS headers for frontend dev server
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Content-Type: application/json; charset=UTF-8');

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Define base paths
define('BASE_PATH', __DIR__);
define('DOCUMENTS_PATH', BASE_PATH . '/documents/');
define('METADATA_PATH', BASE_PATH . '/metadata/');
define('INDEX_FILE', METADATA_PATH . '_index.json');

// Ensure storage directories exist
foreach ([DOCUMENTS_PATH, METADATA_PATH] as $dir) {
    if (!is_dir($dir)) {
        mkdir($dir, 0755, true);
    }
}

// Load config
require_once __DIR__ . '/../config.php';

// Load authentication
require_once BASE_PATH . '/AuthHandler.php';
require_once BASE_PATH . '/AuthMiddleware.php';

// Load helpers
require_once BASE_PATH . '/lib/DocumentFilter.php';
require_once BASE_PATH . '/handlers/UploadHandler.php';
require_once BASE_PATH . '/handlers/MetadataHandler.php';
require_once BASE_PATH . '/handlers/FilterHandler.php';
require_once BASE_PATH . '/handlers/EditHandler.php';

// Route the request
require_once BASE_PATH . '/routes.php';
