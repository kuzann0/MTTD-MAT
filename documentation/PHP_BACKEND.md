# PHP Backend Implementation Guide

## Project Structure

```
backend/
├── public/
│   └── index.php (entry point)
├── src/
│   ├── handlers/
│   │   ├── UploadHandler.php
│   │   ├── MetadataManager.php
│   │   ├── DocumentFilter.php
│   │   └── EditLogger.php
│   ├── websocket/
│   │   ├── WebSocketServer.php
│   │   └── BroadcastManager.php
│   ├── config/
│   │   └── Config.php
│   └── Models/
│       ├── Document.php
│       └── Edit.php
├── storage/
│   ├── documents/
│   ├── metadata/
│   └── index.json
├── routes.php
├── router.php
├── composer.json
└── websocket_server.php
```

## Core Files

### 1. composer.json

```json
{
  "name": "monitoring-tracking/backend",
  "version": "1.0.0",
  "require": {
    "php": ">=7.4",
    "cboden/ratchet": "^0.4.4",
    "symfony/dotenv": "^5.0"
  },
  "autoload": {
    "psr-4": {
      "App\\": "src/"
    }
  }
}
```

### 2. public/index.php (Router Entry Point)

```php
<?php
// Enable error reporting
ini_set('display_errors', 1);
error_reporting(E_ALL);

// CORS headers
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Require autoloader
require_once __DIR__ . '/../vendor/autoload.php';

// Load configuration
require_once __DIR__ . '/../src/config/Config.php';
use App\Config\Config;

Config::init();

// Start session
session_start();

// Route the request
require_once __DIR__ . '/../routes.php';
?>
```

### 3. routes.php

```php
<?php
use App\Handlers\UploadHandler;
use App\Handlers\MetadataManager;
use App\Handlers\DocumentFilter;

header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$path = str_replace('/api', '', $path);

// Remove query string from path
$path = strtok($path, '?');

// Route definitions
$routes = [
    'POST' => [
        '/documents/upload' => 'uploadDocument',
    ],
    'GET' => [
        '/documents' => 'getDocuments',
        '/documents/{docId}' => 'getDocument',
        '/documents/{docId}/history' => 'getDocumentHistory',
    ],
    'PUT' => [
        '/documents/{docId}' => 'updateDocument',
    ],
    'DELETE' => [
        '/documents/{docId}' => 'deleteDocument',
    ]
];

// Match route
$handler = null;
$params = [];

foreach ($routes[$method] ?? [] as $route => $action) {
    if (preg_match('#^' . preg_replace('/\{(\w+)\}/', '(?P<$1>[^/]+)', $route) . '$#', $path, $matches)) {
        $handler = $action;
        $params = array_filter($matches, 'is_string', ARRAY_FILTER_USE_KEY);
        break;
    }
}

if (!$handler) {
    http_response_code(404);
    echo json_encode(['error' => 'Endpoint not found']);
    exit;
}

// Execute handler
try {
    call_user_func_array($handler, [$params]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}

// Handler functions
function uploadDocument($params) {
    $handler = new UploadHandler();
    $handler->handle($_POST, $_FILES);
}

function getDocuments($params) {
    $filter = new DocumentFilter();
    $documents = $filter->filter($_GET);
    echo json_encode($documents);
}

function getDocument($params) {
    $manager = new MetadataManager();
    $doc = $manager->getDocument($params['docId']);
    echo json_encode($doc);
}

function getDocumentHistory($params) {
    $manager = new MetadataManager();
    $history = $manager->getEditHistory($params['docId']);
    echo json_encode($history);
}

function updateDocument($params) {
    $data = json_decode(file_get_contents('php://input'), true);
    $manager = new MetadataManager();
    $result = $manager->updateDocument($params['docId'], $data);
    echo json_encode($result);
}

function deleteDocument($params) {
    $manager = new MetadataManager();
    $result = $manager->deleteDocument($params['docId']);
    echo json_encode($result);
}
?>
```

### 4. src/config/Config.php

```php
<?php
namespace App\Config;

class Config {
    public static $STORAGE_PATH = __DIR__ . '/../../storage';
    public static $DOCUMENTS_PATH = null;
    public static $METADATA_PATH = null;
    public static $INDEX_PATH = null;

    public static $ALLOWED_TYPES = ['docx', 'pdf', 'xlsx'];
    public static $MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

    public static $WS_HOST = 'localhost';
    public static $WS_PORT = 8080;

    public static function init() {
        self::$DOCUMENTS_PATH = self::$STORAGE_PATH . '/documents';
        self::$METADATA_PATH = self::$STORAGE_PATH . '/metadata';
        self::$INDEX_PATH = self::$STORAGE_PATH . '/index.json';

        // Create directories if not exist
        @mkdir(self::$DOCUMENTS_PATH, 0755, true);
        @mkdir(self::$METADATA_PATH, 0755, true);

        // Initialize index if not exist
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
```

### 5. src/handlers/UploadHandler.php

```php
<?php
namespace App\Handlers;

use App\Config\Config;

class UploadHandler {

    public function handle($postData, $files) {
        // Validate input
        if (empty($files['document'])) {
            throw new \Exception('No file uploaded');
        }

        $file = $files['document'];

        // Validate file type
        $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        if (!in_array($ext, Config::$ALLOWED_TYPES)) {
            throw new \Exception('Invalid file type. Allowed: ' . implode(', ', Config::$ALLOWED_TYPES));
        }

        // Validate file size
        if ($file['size'] > Config::$MAX_FILE_SIZE) {
            throw new \Exception('File too large. Max: ' . (Config::$MAX_FILE_SIZE / 1024 / 1024) . ' MB');
        }

        // Check upload errors
        if ($file['error'] !== UPLOAD_ERR_OK) {
            throw new \Exception('Upload error: ' . $file['error']);
        }

        // Generate unique ID
        $docId = $this->generateDocId();

        // Save file
        $filename = $postData['person'] . '_' . basename($file['name']);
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

        // Save metadata file
        $metadataPath = Config::$METADATA_PATH . '/' . $docId . '.json';
        file_put_contents($metadataPath, json_encode($metadata, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));

        // Update index
        $this->updateIndex($metadata);

        // Broadcast via WebSocket
        $this->broadcastEvent('document.created', $metadata);

        // Return response
        header('HTTP/1.1 201 Created');
        echo json_encode([
            'success' => true,
            'docId' => $docId,
            'message' => 'Document uploaded successfully',
            'metadata' => $metadata
        ]);
    }

    private function generateDocId() {
        $index = json_decode(file_get_contents(Config::$INDEX_PATH), true);
        $docId = 'DOC_' . str_pad($index['totalDocs'] + 1, 6, '0', STR_PAD_LEFT);
        return $docId;
    }

    private function updateIndex($metadata) {
        $index = json_decode(file_get_contents(Config::$INDEX_PATH), true);

        $index['documents'][] = [
            'docId' => $metadata['docId'],
            'filename' => $metadata['filename'],
            'person' => $metadata['person'],
            'subject' => $metadata['subject'],
            'date' => substr($metadata['uploadedDate'], 0, 10), // YYYY-MM-DD
            'label' => $metadata['label'],
            'color' => $metadata['color'],
            'uploadedDate' => $metadata['uploadedDate']
        ];

        $index['totalDocs'] = count($index['documents']);
        $index['lastUpdated'] = date('c');

        file_put_contents(Config::$INDEX_PATH, json_encode($index, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    }

    private function broadcastEvent($eventType, $data) {
        // TODO: Send to WebSocket server
        // For now, log event
        error_log('[' . $eventType . '] ' . json_encode($data));
    }
}
?>
```

### 6. src/handlers/MetadataManager.php

```php
<?php
namespace App\Handlers;

use App\Config\Config;

class MetadataManager {

    public function getDocument($docId) {
        $metadataPath = Config::$METADATA_PATH . '/' . $docId . '.json';

        if (!file_exists($metadataPath)) {
            throw new \Exception('Document not found');
        }

        return json_decode(file_get_contents($metadataPath), true);
    }

    public function getEditHistory($docId) {
        $metadata = $this->getDocument($docId);
        return $metadata['edits'] ?? [];
    }

    public function updateDocument($docId, $data) {
        $metadata = $this->getDocument($docId);

        // Log edit for each changed field
        $edits = [];
        foreach (['person', 'subject', 'remarks', 'label', 'color'] as $field) {
            if (isset($data[$field]) && $data[$field] !== $metadata[$field]) {
                $edits[] = [
                    'timestamp' => date('c'),
                    'field' => $field,
                    'oldValue' => $metadata[$field] ?? '',
                    'newValue' => $data[$field],
                    'editedBy' => $_SESSION['user'] ?? 'anonymous'
                ];
            }
        }

        // Update metadata
        foreach ($data as $key => $value) {
            if (in_array($key, ['person', 'subject', 'remarks', 'label', 'color'])) {
                $metadata[$key] = $value;
            }
        }

        // Append edits
        $metadata['edits'] = array_merge($metadata['edits'] ?? [], $edits);

        // Save updated metadata
        $metadataPath = Config::$METADATA_PATH . '/' . $docId . '.json';
        file_put_contents($metadataPath, json_encode($metadata, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));

        // Update index
        $this->updateIndexForDocument($metadata);

        // Broadcast event
        $this->broadcastEvent('document.updated', $metadata);

        return [
            'success' => true,
            'updatedDoc' => $metadata,
            'timestamp' => date('c')
        ];
    }

    public function deleteDocument($docId) {
        $metadata = $this->getDocument($docId);

        // Soft delete: mark in metadata
        $metadata['deleted'] = true;
        $metadata['deletedDate'] = date('c');

        $metadataPath = Config::$METADATA_PATH . '/' . $docId . '.json';
        file_put_contents($metadataPath, json_encode($metadata, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));

        // Remove from index
        $this->removeFromIndex($docId);

        // Broadcast event
        $this->broadcastEvent('document.deleted', ['docId' => $docId]);

        return [
            'success' => true,
            'deletedId' => $docId,
            'timestamp' => date('c')
        ];
    }

    private function updateIndexForDocument($metadata) {
        $index = json_decode(file_get_contents(Config::$INDEX_PATH), true);

        // Find and update document in index
        foreach ($index['documents'] as &$doc) {
            if ($doc['docId'] === $metadata['docId']) {
                $doc['person'] = $metadata['person'];
                $doc['subject'] = $metadata['subject'];
                $doc['label'] = $metadata['label'];
                $doc['color'] = $metadata['color'];
                break;
            }
        }

        $index['lastUpdated'] = date('c');
        file_put_contents(Config::$INDEX_PATH, json_encode($index, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    }

    private function removeFromIndex($docId) {
        $index = json_decode(file_get_contents(Config::$INDEX_PATH), true);

        $index['documents'] = array_filter($index['documents'], function($doc) use ($docId) {
            return $doc['docId'] !== $docId;
        });

        $index['totalDocs'] = count($index['documents']);
        $index['lastUpdated'] = date('c');

        file_put_contents(Config::$INDEX_PATH, json_encode($index, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    }

    private function broadcastEvent($eventType, $data) {
        error_log('[' . $eventType . '] ' . json_encode($data));
    }
}
?>
```

### 7. src/handlers/DocumentFilter.php

```php
<?php
namespace App\Handlers;

use App\Config\Config;

class DocumentFilter {

    public function filter($query) {
        $index = json_decode(file_get_contents(Config::$INDEX_PATH), true);
        $documents = $index['documents'];

        // Filter: exclude deleted documents
        $documents = array_filter($documents, function($doc) {
            return !isset($doc['deleted']) || !$doc['deleted'];
        });

        // Filter: date range
        if (!empty($query['dateFrom'])) {
            $dateFrom = strtotime($query['dateFrom']);
            $documents = array_filter($documents, function($doc) use ($dateFrom) {
                return strtotime($doc['date']) >= $dateFrom;
            });
        }

        if (!empty($query['dateTo'])) {
            $dateTo = strtotime($query['dateTo'] . ' 23:59:59');
            $documents = array_filter($documents, function($doc) use ($dateTo) {
                return strtotime($doc['date']) <= $dateTo;
            });
        }

        // Filter: person
        if (!empty($query['person'])) {
            $documents = array_filter($documents, function($doc) use ($query) {
                return stripos($doc['person'], $query['person']) !== false;
            });
        }

        // Filter: subject
        if (!empty($query['subject'])) {
            $documents = array_filter($documents, function($doc) use ($query) {
                return stripos($doc['subject'], $query['subject']) !== false;
            });
        }

        // Sort by date desc (newest first)
        usort($documents, function($a, $b) {
            return strtotime($b['uploadedDate']) <=> strtotime($a['uploadedDate']);
        });

        return array_values($documents);
    }
}
?>
```

### 8. src/websocket/WebSocketServer.php

```php
<?php
namespace App\WebSocket;

use Ratchet\MessageComponentInterface;
use Ratchet\ConnectionInterface;
use App\Config\Config;

class WebSocketServer implements MessageComponentInterface {

    protected $clients;

    public function __construct() {
        $this->clients = new \SplObjectStorage;
    }

    public function onOpen(ConnectionInterface $conn) {
        $this->clients->attach($conn);
        echo "[" . date('Y-m-d H:i:s') . "] New connection from {$conn->remoteAddress}\n";
    }

    public function onMessage(ConnectionInterface $from, $msg) {
        $data = json_decode($msg, true);

        // Handle subscription to events
        if ($data['action'] === 'subscribe') {
            echo "Client subscribed to: {$data['event']}\n";
        }
    }

    public function onClose(ConnectionInterface $conn) {
        $this->clients->detach($conn);
        echo "[" . date('Y-m-d H:i:s') . "] Connection closed\n";
    }

    public function onError(ConnectionInterface $conn, \Exception $e) {
        echo "Error: {$e->getMessage()}\n";
        $conn->close();
    }

    public function broadcast($event, $data) {
        $msg = json_encode([
            'type' => $event,
            'data' => $data,
            'timestamp' => date('c')
        ]);

        foreach ($this->clients as $client) {
            $client->send($msg);
        }
    }
}
?>
```

### 9. websocket_server.php (Standalone Server)

```php
<?php
require_once __DIR__ . '/vendor/autoload.php';
require_once __DIR__ . '/src/config/Config.php';

use Ratchet\Server\IoServer;
use Ratchet\Http\HttpServer;
use Ratchet\WebSocket\WsServer;
use App\WebSocket\WebSocketServer;
use App\Config\Config;

Config::init();

$loop = React\EventLoop\Factory::create();
$app = new WebSocketServer();

$server = IoServer::factory(
    new HttpServer(
        new WsServer($app)
    ),
    Config::$WS_PORT,
    Config::$WS_HOST
);

echo "WebSocket server started on ws://" . Config::$WS_HOST . ":" . Config::$WS_PORT . "\n";

$server->run();
?>
```

## API Testing Examples

### Upload Document

```bash
curl -X POST http://localhost:8000/api/documents/upload \
  -F "document=@resume.docx" \
  -F "person=John Doe" \
  -F "subject=Employment" \
  -F "remarks=Updated resume"
```

### Get All Documents

```bash
curl "http://localhost:8000/api/documents?person=John&subject=Employment"
```

### Get Single Document

```bash
curl http://localhost:8000/api/documents/DOC_000001
```

### Update Document

```bash
curl -X PUT http://localhost:8000/api/documents/DOC_000001 \
  -H "Content-Type: application/json" \
  -d '{
    "person": "John Doe",
    "subject": "Employment",
    "remarks": "Updated resume - Final version",
    "label": "Approved",
    "color": "#51CF66"
  }'
```

## Security Considerations

1. **File Upload Validation**:
   - Whitelist file types
   - Check file size limits
   - Validate MIME type
   - Store outside web root

2. **CORS Headers**:
   - Restrict to frontend domain
   - Only allow necessary methods

3. **Input Sanitization**:
   - Validate all inputs
   - Use prepared statements (if using DB)
   - Escape JSON output

4. **Access Control** (Phase 2):
   - Add authentication
   - Implement roles (viewer, editor, admin)
   - Log access attempts

## Performance Optimization

1. **Index-based filtering**: Load index.json for searches
2. **Lazy loading**: Fetch full metadata only when needed
3. **Caching**: Use Redis for frequently accessed data
4. **Compression**: Gzip responses for large datasets
5. **Archival**: Move old documents to separate storage

## File Locking Example

```php
// Prevent concurrent writes
$lockFile = Config::$METADATA_PATH . '/' . $docId . '.lock';
$fp = fopen($lockFile, 'w');

if (flock($fp, LOCK_EX)) {
    // Perform update
    file_put_contents($metadataPath, json_encode($metadata));
    flock($fp, LOCK_UN);
}
fclose($fp);
```
