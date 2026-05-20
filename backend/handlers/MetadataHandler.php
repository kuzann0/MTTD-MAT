<?php
/**
 * MetadataHandler — read metadata and serve files
 */

class MetadataHandler
{
    public function get(string $id): array
    {
        $id   = $this->sanitizeId($id);
        $path = METADATA_PATH . $id . '.json';

        if (!file_exists($path)) {
            http_response_code(404);
            return ['error' => 'Document not found'];
        }

        return json_decode(file_get_contents($path), true);
    }

    public function serveFile(string $id): void
    {
        $id       = $this->sanitizeId($id);
        $path     = METADATA_PATH . $id . '.json';

        if (!file_exists($path)) {
            http_response_code(404);
            echo json_encode(['error' => 'Not found']);
            return;
        }

        $meta     = json_decode(file_get_contents($path), true);
        $filePath = DOCUMENTS_PATH . $meta['filename'];

        if (!file_exists($filePath)) {
            http_response_code(404);
            echo json_encode(['error' => 'File not found on disk']);
            return;
        }

        // Clear JSON header, set appropriate mime
        header_remove('Content-Type');
        header('Content-Type: ' . ($meta['mimeType'] ?? 'application/octet-stream'));
        header('Content-Disposition: inline; filename="' . addslashes($meta['originalName']) . '"');
        header('Content-Length: ' . filesize($filePath));
        header('Cache-Control: private, max-age=3600');
        readfile($filePath);
    }

    private function sanitizeId(string $id): string
    {
        // Only allow hex chars (matches our generateId format)
        return preg_replace('/[^a-f0-9]/i', '', $id);
    }
}
