# Backend Setup & Implementation Guide (Phase 1 MVP)

This guide walks you through setting up the PHP backend for the Document Monitoring system.

---

## 🚀 Quick Start

### 1. Prerequisites

- PHP 7.4 or higher (check: `php --version`)
- Composer (check: `composer --version`)
- About 30 minutes to set up

### 2. Create Backend Directory Structure

```bash
# From the root project directory
mkdir backend
cd backend

# Create subdirectories
mkdir -p src/{handlers,websocket,config} storage/{documents,metadata}

# Initialize as a PHP project (optional but recommended)
composer init
```

### 3. Set Up Basic Files

Create these files in your `backend/` directory:

#### File: `public/index.php`

```php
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
```

#### File: `src/config/Config.php`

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
```

#### File: `routes.php`

```php
<?php
header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$path = str_replace('/api', '', $path);
$path = strtok($path, '?');

// Define routes
if ($method === 'POST' && $path === '/documents/upload') {
    require_once __DIR__ . '/src/handlers/UploadHandler.php';
    use App\Handlers\UploadHandler;

    $handler = new UploadHandler();
    $handler->handle($_POST, $_FILES);

} elseif ($method === 'GET' && $path === '/documents') {
    require_once __DIR__ . '/src/handlers/DocumentFilter.php';
    use App\Handlers\DocumentFilter;

    $filter = new DocumentFilter();
    $documents = $filter->filter($_GET);
    http_response_code(200);
    echo json_encode($documents);

} else {
    http_response_code(404);
    echo json_encode(['error' => 'Endpoint not found']);
}
?>
```

#### File: `src/handlers/UploadHandler.php`

```php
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
```

#### File: `src/handlers/DocumentFilter.php`

```php
<?php
namespace App\Handlers;

use App\Config\Config;

class DocumentFilter {

    public function filter($query) {
        $index = json_decode(file_get_contents(Config::$INDEX_PATH), true);
        $documents = $index['documents'] ?? [];

        // Filter by date range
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

        // Filter by person
        if (!empty($query['person'])) {
            $documents = array_filter($documents, function($doc) use ($query) {
                return stripos($doc['person'], $query['person']) !== false;
            });
        }

        // Filter by subject
        if (!empty($query['subject'])) {
            $documents = array_filter($documents, function($doc) use ($query) {
                return stripos($doc['subject'], $query['subject']) !== false;
            });
        }

        // Sort by date (newest first)
        usort($documents, function($a, $b) {
            return strtotime($b['uploadedDate']) <=> strtotime($a['uploadedDate']);
        });

        return array_values($documents);
    }
}
?>
```

### 4. Run the Backend Server

```bash
# From your backend directory
php -S localhost:8000

# Or from project root
cd backend && php -S localhost:8000
```

You should see:

```
Development Server (http://localhost:8000)
Listening on http://localhost:8000
Press Ctrl+C to quit:
```

---

## 🧪 Testing the Backend

### Test Upload

```bash
curl -X POST http://localhost:8000/api/documents/upload \
  -F "document=@test.docx" \
  -F "person=John Doe" \
  -F "subject=Employee File" \
  -F "remarks=Initial upload"
```

Expected response:

```json
{
  "success": true,
  "docId": "DOC_000001",
  "metadata": { ... }
}
```

### Test Get Documents

```bash
curl http://localhost:8000/api/documents
```

Expected response:

```json
[
  {
    "docId": "DOC_000001",
    "filename": "John Doe_test.docx",
    "uploadedDate": "2026-04-12T10:30:00Z",
    "person": "John Doe",
    "subject": "Employee File",
    "label": "Pending",
    "color": "#FF6B6B"
  }
]
```

### Test Filter

```bash
curl "http://localhost:8000/api/documents?person=John"
```

---

## 📁 Final Backend Structure

```
backend/
├── public/
│   └── index.php             (router entry point)
├── src/
│   ├── config/
│   │   └── Config.php
│   ├── handlers/
│   │   ├── UploadHandler.php
│   │   ├── DocumentFilter.php
│   │   └── MetadataManager.php (Phase 2)
│   └── websocket/            (Phase 2)
├── storage/
│   ├── documents/            (uploaded files)
│   └── metadata/             (.json metadata files)
├── routes.php
└── composer.json (optional)
```

---

## 🔧 Additional Endpoints (Bonus)

### Get Single Document

Create `src/handlers/MetadataManager.php`:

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

    public function updateDocument($docId, $data) {
        $metadata = $this->getDocument($docId);

        // Update fields
        foreach (['person', 'subject', 'remarks', 'label', 'color'] as $field) {
            if (isset($data[$field])) {
                $metadata[$field] = $data[$field];
            }
        }

        // Save updated metadata
        $metadataPath = Config::$METADATA_PATH . '/' . $docId . '.json';
        file_put_contents($metadataPath, json_encode($metadata, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));

        // Update index
        $this->updateIndexForDocument($metadata);

        return [
            'success' => true,
            'updatedDoc' => $metadata
        ];
    }

    private function updateIndexForDocument($metadata) {
        $index = json_decode(file_get_contents(Config::$INDEX_PATH), true);

        foreach ($index['documents'] as &$doc) {
            if ($doc['docId'] === $metadata['docId']) {
                $doc['person'] = $metadata['person'];
                $doc['subject'] = $metadata['subject'];
                $doc['label'] = $metadata['label'];
                $doc['color'] = $metadata['color'];
                break;
            }
        }

        file_put_contents(Config::$INDEX_PATH, json_encode($index, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    }
}
?>
```

Add to `routes.php`:

```php
} elseif ($method === 'GET' && preg_match('/^\/documents\/(DOC_\d+)$/', $path, $matches)) {
    require_once __DIR__ . '/src/handlers/MetadataManager.php';
    use App\Handlers\MetadataManager;

    $manager = new MetadataManager();
    $doc = $manager->getDocument($matches[1]);
    http_response_code(200);
    echo json_encode($doc);

} elseif ($method === 'PUT' && preg_match('/^\/documents\/(DOC_\d+)$/', $path, $matches)) {
    require_once __DIR__ . '/src/handlers/MetadataManager.php';
    use App\Handlers\MetadataManager;

    $data = json_decode(file_get_contents('php://input'), true);
    $manager = new MetadataManager();
    $result = $manager->updateDocument($matches[1], $data);
    http_response_code(200);
    echo json_encode($result);
```

---

## ⚙️ Directory Permissions

Make sure storage directories have correct permissions:

```bash
# From backend directory
chmod -R 755 storage/
chmod -R 644 storage/metadata/*.json
```

---

## 🐛 Troubleshooting

### "Failed to create directory"

```bash
# Check write permissions
ls -la storage/
# Grant write access
chmod -R 777 storage/
```

### "File upload failed"

- Check file size (must be < 50 MB)
- Verify file type (.docx, .pdf, .xlsx)
- Check `/storage/documents/` exists and is writable

### "CORS error from frontend"

- Verify `CORS headers` in `public/index.php`
- Check that frontend URL matches in `Access-Control-Allow-Origin`
- Frontend URL should be `http://localhost:5174`

### "No responses from API"

- Verify server is running: `php -S localhost:8000`
- Check `.env` in frontend has correct API URL
- Test directly: `curl http://localhost:8000/api/documents`

---

## ✅ Phase 1 Minimal Backend Checklist

- [ ] Create `public/index.php` with router
- [ ] Create `src/config/Config.php`
- [ ] Create `src/handlers/UploadHandler.php`
- [ ] Create `src/handlers/DocumentFilter.php`
- [ ] Create `routes.php`
- [ ] Create `storage/documents/` and `storage/metadata/` directories
- [ ] Test upload with curl
- [ ] Test GET documents with curl
- [ ] Connect frontend and test via browser
- [ ] Upload document from UI
- [ ] Verify it appears in dashboard
- [ ] Test filtering

---

## 📚 Next Steps

### Phase 2 (Real-Time)

- Add remaining endpoints (GET single, PUT update, DELETE)
- Implement WebSocket server
- Add edit history tracking

### Phase 3 (Scaling)

- Migrate to SQLite
- Add authentication
- Implement PDF/Excel preview
- Add full-text search

---

## 📞 Need Help?

Check the full backend guide: See `PHP_BACKEND.md` in the root project directory.

---

**Backend is ready! Now connect it to the frontend and start uploading documents! 🚀**
