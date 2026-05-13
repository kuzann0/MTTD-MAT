<?php
namespace App\Config;

class Config {
    public static $STORAGE_PATH = __DIR__ . '/../../storage';
    public static $DOCUMENTS_PATH = null;
    public static $METADATA_PATH = null;
    public static $INDEX_PATH = null;
    
    public static $ALLOWED_TYPES = ['docx', 'pdf', 'xlsx'];
    public static $MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
    
    public static function init() {
        self::$DOCUMENTS_PATH = self::$STORAGE_PATH . '/documents';
        self::$METADATA_PATH = self::$STORAGE_PATH . '/metadata';
        self::$INDEX_PATH = self::$STORAGE_PATH . '/index.json';
        
        // Create directories
        @mkdir(self::$DOCUMENTS_PATH, 0755, true);
        @mkdir(self::$METADATA_PATH, 0755, true);
        
        // Initialize index if not exists
        if (!file_exists(self::$INDEX_PATH)) {
            file_put_contents(self::$INDEX_PATH, json_encode([
                'totalDocs' => 0,
                'lastUpdated' => date('c'),
                'documents' => []
            ]));
        }
    }
}
?>
