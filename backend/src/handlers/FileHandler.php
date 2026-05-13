<?php
namespace App\Handlers;

class FileHandler {
    private $storagePath;
    
    public function __construct() {
        $this->storagePath = __DIR__ . '/../../storage/documents';
    }
    
    public function serve($docId) {
        // Validate docId - prevent directory traversal
        if (!preg_match('/^[a-zA-Z0-9_-]+$/', $docId)) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid document ID']);
            return;
        }
        
        // Get document meta to find the filename
        $metadataPath = __DIR__ . '/../../storage/metadata/' . $docId . '.json';
        
        if (!file_exists($metadataPath)) {
            http_response_code(404);
            echo json_encode(['error' => 'Document not found']);
            return;
        }
        
        $metadata = json_decode(file_get_contents($metadataPath), true);
        $filename = $metadata['filename'] ?? null;
        
        if (!$filename) {
            http_response_code(404);
            echo json_encode(['error' => 'Document filename not found']);
            return;
        }
        
        // Construct full file path
        $filePath = $this->storagePath . '/' . $docId . '/' . $filename;
        
        if (!file_exists($filePath)) {
            http_response_code(404);
            echo json_encode(['error' => 'File not found on disk']);
            return;
        }
        
        // Determine MIME type based on file extension
        $fileExt = strtolower(pathinfo($filePath, PATHINFO_EXTENSION));
        $mimeType = $this->getMimeType($fileExt);
        
        // Send file with proper headers
        header('Content-Type: ' . $mimeType);
        header('Content-Length: ' . filesize($filePath));
        header('Content-Disposition: inline; filename="' . basename($filePath) . '"');
        header('Cache-Control: public, max-age=3600');
        
        readfile($filePath);
    }
    
    private function getMimeType($extension) {
        $mimeTypes = [
            'pdf' => 'application/pdf',
            'doc' => 'application/msword',
            'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'xls' => 'application/vnd.ms-excel',
            'xlsx' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'ppt' => 'application/vnd.ms-powerpoint',
            'pptx' => 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'txt' => 'text/plain',
            'csv' => 'text/csv',
            'jpg' => 'image/jpeg',
            'jpeg' => 'image/jpeg',
            'png' => 'image/png',
            'gif' => 'image/gif',
            'webp' => 'image/webp',
            'zip' => 'application/zip',
            'md' => 'text/markdown',
        ];
        
        return $mimeTypes[$extension] ?? 'application/octet-stream';
    }
}
?>
