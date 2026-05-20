<?php
/**
 * DocTrack - Router
 * Maps HTTP method + URI path to handler functions
 */

$method = $_SERVER['REQUEST_METHOD'];
$uri    = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

// Strip /api prefix if served via subdirectory
$uri = preg_replace('#^/api#', '', $uri);
$uri = rtrim($uri, '/') ?: '/';

// Helper: send JSON response
function jsonResponse(mixed $data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

// Helper: extract {id} from URI like /document/abc123
function extractId(string $uri, string $prefix): ?string
{
    $pattern = '#^' . preg_quote($prefix, '#') . '/([^/]+)$#';
    if (preg_match($pattern, $uri, $m)) {
        return $m[1];
    }
    return null;
}

// ── Routes ────────────────────────────────────────────────────────────────────

// GET /documents — list / filter documents
if ($method === 'GET' && $uri === '/documents') {
    $handler = new FilterHandler();
    jsonResponse($handler->handle($_GET));
}

// GET /document/{id} — single document metadata
if ($method === 'GET' && ($id = extractId($uri, '/document'))) {
    $handler = new MetadataHandler();
    jsonResponse($handler->get($id));
}

// POST /upload — upload new document
if ($method === 'POST' && $uri === '/upload') {
    $handler = new UploadHandler();
    jsonResponse($handler->handle(), 201);
}

// PUT /document/{id} — edit document metadata
if ($method === 'PUT' && ($id = extractId($uri, '/document'))) {
    $body    = json_decode(file_get_contents('php://input'), true) ?? [];
    $handler = new EditHandler();
    jsonResponse($handler->handle($id, $body));
}

// DELETE /document/{id} — archive document
if ($method === 'DELETE' && ($id = extractId($uri, '/document'))) {
    $handler = new EditHandler();
    jsonResponse($handler->archive($id));
}

// PUT /document/{id}/restore — unarchive
if ($method === 'PUT' && ($id = extractId($uri, '/document/restore') ?? extractId(str_replace('/restore', '', $uri), '/document'))) {
    if (str_ends_with($uri, '/restore')) {
        $handler = new EditHandler();
        jsonResponse($handler->restore(basename(dirname($uri))));
    }
}

// GET /preview/{id} — serve raw file for preview
if ($method === 'GET' && ($id = extractId($uri, '/preview'))) {
    $handler = new MetadataHandler();
    $handler->serveFile($id);
    exit;
}

// Fallback: 404
jsonResponse(['error' => 'Not found', 'uri' => $uri], 404);
