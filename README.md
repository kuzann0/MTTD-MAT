# DocTrack — Document Tracking System

A professional, Apple-grade document tracking web application built with pure Vanilla HTML/CSS/JS and PHP 8+. No database required — all storage is flat-file JSON.

---

## Features

- **Document Upload** — Drag & drop or file picker with metadata fields (person, subject, label, remarks)
- **Dashboard** — Active documents with grid/list toggle (persisted in localStorage)
- **Archive** — Full document history with restore capability
- **Metadata Editing** — Inline editing with change log tracking
- **Filtering & Search** — Real-time filters by person, subject, label, date range, full-text search
- **Real-time Updates** — Server-Sent Events (SSE) for live collaboration
- **Preview** — In-modal preview for images, PDFs, and text files
- **No database** — JSON flat-file storage only

---

## Project Structure

```
doctrack/
├── backend/
│   ├── index.php              # Entry point + autoloader
│   ├── routes.php             # URL router
│   ├── events.php             # SSE real-time endpoint
│   ├── handlers/
│   │   ├── UploadHandler.php  # File upload + metadata creation
│   │   ├── MetadataHandler.php # Read metadata + serve files
│   │   ├── FilterHandler.php  # Filter delegation
│   │   └── EditHandler.php    # Metadata updates + archive
│   ├── lib/
│   │   └── DocumentFilter.php # Filtering logic
│   ├── documents/             # Raw uploaded files (auto-created)
│   └── metadata/              # JSON metadata files (auto-created)
├── frontend/
│   └── index.html             # Complete SPA (HTML + CSS + JS)
├── .htaccess                  # Apache routing rules
└── README.md
```

---

## Setup Instructions

### Requirements

- PHP 8.0 or higher
- A web server (Apache with mod_rewrite, Nginx, or PHP built-in server)
- Modern browser (Chrome, Firefox, Safari, Edge)

---

### Option A — PHP Built-in Server (Easiest for development)

```bash
# Clone or unzip the project
cd doctrack

# Start PHP server from project root
php -S localhost:8080 -t .

# The app will route /api/* to backend/ and / to frontend/
# For PHP built-in server, you need the router script:
php -S localhost:8080 router.php
```

Create a `router.php` in the project root:

```php
<?php
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if (str_starts_with($uri, '/api/events')) {
    require __DIR__ . '/backend/events.php';
} elseif (str_starts_with($uri, '/api/')) {
    $_SERVER['REQUEST_URI'] = preg_replace('#^/api#', '', $uri);
    require __DIR__ . '/backend/index.php';
} elseif (is_file(__DIR__ . '/frontend' . $uri)) {
    return false; // Serve static files directly
} else {
    require __DIR__ . '/frontend/index.html';
}
```

Then visit: **http://localhost:8080**

---

### Option B — Apache

1. Enable `mod_rewrite`
2. Place the project in your web root or a virtual host
3. The included `.htaccess` handles routing automatically
4. Ensure PHP has write permissions to `backend/documents/` and `backend/metadata/`

```bash
chmod -R 755 backend/documents backend/metadata
```

Visit your configured domain.

---

### Option C — Nginx

Add this to your server block:

```nginx
server {
    listen 80;
    server_name doctrack.local;
    root /path/to/doctrack;

    # SSE endpoint
    location = /api/events {
        fastcgi_pass unix:/var/run/php/php8.2-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $document_root/backend/events.php;
        include fastcgi_params;
        fastcgi_read_timeout 60;
        proxy_buffering off;
    }

    # API routes
    location /api/ {
        fastcgi_pass unix:/var/run/php/php8.2-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $document_root/backend/index.php;
        fastcgi_param REQUEST_URI $request_uri;
        include fastcgi_params;
    }

    # Frontend SPA
    location / {
        try_files /frontend$uri /frontend/index.html;
    }
}
```

---

## File Storage

All data is stored as flat files:

| Path | Contents |
|------|----------|
| `backend/documents/{id}_{filename}` | Raw uploaded file |
| `backend/metadata/{id}.json` | Document metadata |
| `backend/metadata/_events.json` | SSE event queue |
| `backend/metadata/_index.json` | Master index (auto-built) |

### Metadata JSON format

```json
{
  "id": "a1b2c3d4e5f6a7b8",
  "filename": "a1b2c3d4e5f6a7b8_report.pdf",
  "originalName": "report.pdf",
  "mimeType": "application/pdf",
  "size": 204800,
  "uploadedAt": "2025-05-20T10:00:00+00:00",
  "person": "Jane Doe",
  "subject": "Q4 Results",
  "label": "finance",
  "remarks": "Final version approved",
  "archived": false,
  "updateLog": [
    {
      "timestamp": "2025-05-20T11:00:00+00:00",
      "field": "remarks",
      "old": "",
      "new": "Final version approved"
    }
  ]
}
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/documents` | List documents with filters |
| `GET` | `/api/document/{id}` | Get single document metadata |
| `POST` | `/api/upload` | Upload new document (multipart/form-data) |
| `PUT` | `/api/document/{id}` | Update metadata fields |
| `DELETE` | `/api/document/{id}` | Archive document |
| `PUT` | `/api/document/{id}/restore` | Restore archived document |
| `GET` | `/api/preview/{id}` | Serve raw file for preview |
| `GET` | `/api/events` | SSE stream for real-time updates |

### Filter parameters (GET /api/documents)

| Param | Example | Description |
|-------|---------|-------------|
| `search` | `report` | Full-text search |
| `person` | `Jane` | Filter by person (contains) |
| `subject` | `Q4` | Filter by subject (contains) |
| `label` | `finance` | Filter by label (contains) |
| `remarks` | `final` | Filter by remarks (contains) |
| `dateFrom` | `2025-01-01` | From date |
| `dateTo` | `2025-12-31` | To date |
| `archived` | `false` / `true` | Archive status |

---

## Supported File Types

| Type | Extensions |
|------|-----------|
| Images | jpg, jpeg, png, gif, webp |
| Documents | pdf, txt, csv, doc, docx, xls, xlsx |

Maximum file size: **50 MB**

---

## Real-time Updates

The app uses Server-Sent Events (SSE) for real-time collaboration:

1. Frontend connects to `/api/events` via `EventSource`
2. When metadata is updated via `PUT /api/document/{id}`, the backend writes an event to `_events.json`
3. The SSE endpoint polls `_events.json` and streams new events to connected clients
4. Frontend receives `metadata:updated` events and refreshes the affected document

The SSE connection automatically reconnects if dropped.

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘/Ctrl + U` | Open upload dialog |
| `Escape` | Close modal / dialog |
| Drag file onto window | Open upload dialog |

---

## Security Notes

- File types validated by MIME type (not just extension) using PHP's `finfo`
- File IDs are random hex — not sequential or guessable
- All metadata IDs sanitized to hex-only characters before file access
- No direct file path traversal possible
- For production: add authentication, rate limiting, and HTTPS

---

## License

MIT — free to use and modify.
