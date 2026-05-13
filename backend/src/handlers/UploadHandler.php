<?php
namespace App\Handlers;

use App\Config\Config;

class UploadHandler {
    
    public function handle($postData, $files) {
        try {
            // Validate file
            if (empty($files['document'])) {
                throw new \Exception('No file uploaded');
            }
            
            $file = $files['document'];
            
            // Validate file type
            $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
            if (!in_array($ext, Config::$ALLOWED_TYPES)) {
                throw new \Exception('Invalid file type');
            }
            
            // Validate file size
            if ($file['size'] > Config::$MAX_FILE_SIZE) {
                throw new \Exception('File too large');
            }
            
            // Generate ID
            $docId = $this->generateDocId();
            
            // Save file
            $filename = ($postData['person'] ?? 'Doc') . '_' . basename($file['name']);
            $filePath = Config::$DOCUMENTS_PATH . '/' . $docId . '_' . $filename;
            
            if (!move_uploaded_file($file['tmp_name'], $filePath)) {
                throw new \Exception('Failed to save file');
            }
            
            // Create metadata
            $metadata = [
                'docId' => $docId,
                'filename' => $filename,
                'uploadedDate' => date('c'),
                'person' => $postData['person'] ?? '',
                'subject' => $postData['subject'] ?? '',
                'remarks' => $postData['remarks'] ?? '',
                'label' => $postData['label'] ?? 'Pending',
                'color' => $postData['color'] ?? '#FF6B6B',
                'fileType' => $ext,
                'filePath' => $filePath,
                'edits' => []
            ];
            
            // Save metadata
            $metadataPath = Config::$METADATA_PATH . '/' . $docId . '.json';
            file_put_contents($metadataPath, json_encode($metadata, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
            
            // Update index
            $this->updateIndex($metadata);
            
            // Success response
            header('HTTP/1.1 201 Created');
            echo json_encode([
                'success' => true,
                'docId' => $docId,
                'metadata' => $metadata
            ]);
            
        } catch (\Exception $e) {
            http_response_code(400);
            echo json_encode(['error' => $e->getMessage()]);
        }
    }
    
    private function generateDocId() {
        $index = json_decode(file_get_contents(Config::$INDEX_PATH), true);
        $num = $index['totalDocs'] + 1;
        return 'DOC_' . str_pad($num, 6, '0', STR_PAD_LEFT);
    }
    
    private function updateIndex($metadata) {
        $index = json_decode(file_get_contents(Config::$INDEX_PATH), true);
        
        $index['documents'][] = [
            'docId' => $metadata['docId'],
            'filename' => $metadata['filename'],
            'uploadedDate' => $metadata['uploadedDate'],
            'person' => $metadata['person'],
            'subject' => $metadata['subject'],
            'date' => substr($metadata['uploadedDate'], 0, 10),
            'label' => $metadata['label'],
            'color' => $metadata['color']
        ];
        
        $index['totalDocs'] = count($index['documents']);
        $index['lastUpdated'] = date('c');
        
        file_put_contents(Config::$INDEX_PATH, json_encode($index, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    }
}
?>
