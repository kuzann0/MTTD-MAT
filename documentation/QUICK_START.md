# Quick Start Implementation Guide

## 🚀 Phase 1: MVP (Core Features - 2 weeks)

### Week 1: Backend Foundation + Upload

#### Day 1-2: Project Setup

```bash
# Backend setup
mkdir backend
cd backend
composer init
composer require cboden/ratchet
mkdir -p src/{handlers,websocket,config} storage/{documents,metadata}

# Create directory structure
touch public/index.php routes.php src/config/Config.php
touch src/handlers/{UploadHandler,MetadataManager,DocumentFilter}.php
```

#### Day 3: Implement Config & Upload Endpoint

1. Copy Config.php from PHP_BACKEND.md
2. Copy UploadHandler.php from PHP_BACKEND.md
3. Test upload endpoint:
   ```bash
   php -S localhost:8000
   # From another terminal:
   curl -X POST http://localhost:8000/api/documents/upload \
     -F "document=@test.docx" \
     -F "person=Test User" \
     -F "subject=Test"
   ```

#### Day 4: Implement MetadataManager & Filters

1. Copy MetadataManager.php
2. Copy DocumentFilter.php
3. Implement GET `/api/documents` endpoint
4. Test filtering with sample data

#### Day 5: Route Setup & Testing

1. Copy routes.php from PHP_BACKEND.md
2. Set up all endpoints
3. Test with Postman/curl:
   - POST /documents/upload
   - GET /documents
   - GET /documents/{docId}
   - PUT /documents/{docId}

### Week 2: Frontend Foundation + Integration

#### Day 6-7: React Component Setup

```bash
cd ../frontend # Already in Vite project
npm install axios zustand
# Component structure already defined in REACT_COMPONENTS.md
```

Create file structure:

```
src/
├── components/
│   ├── Dashboard/
│   │   ├── Dashboard.jsx
│   │   ├── DocumentGrid.jsx
│   │   ├── DocumentCard.jsx
│   └── ...
├── hooks/
│   ├── useDocuments.js
│   └── useLocalStorage.js
├── services/
│   └── api.js
└── styles/
    └── components.css
```

#### Day 8: Implement Core Components

1. Dashboard.jsx
2. DocumentGrid.jsx + DocumentCard.jsx
3. Filters.jsx + sub-filters
4. useDocuments hook
5. api.js service

#### Day 9: DocumentView & EditModule

1. DocumentView.jsx
2. EditModule.jsx
3. MetadataPanel.jsx
4. RemarksPanel.jsx

#### Day 10: Integration Testing

1. Test upload → appears in dashboard
2. Test filter → results update
3. Test edit → metadata changes
4. Test view → full document display

### MVP Deliverables

- [x] Upload .docx/.pdf/.xlsx
- [x] Display documents in grid
- [x] Metadata display (person, subject, date)
- [x] Basic filtering (date, person, subject)
- [x] Edit metadata modal
- [x] Full document view
- [x] Color labels
- [x] Remarks/notes display

---

## 🔄 Phase 2: Real-Time & Advanced (1 week)

### Day 11-12: WebSocket Integration

1. Create WebSocketServer.php from PHP_BACKEND.md
2. Start WebSocket server:

   ```bash
   cd backend
   php websocket_server.php
   # Output: WebSocket server started on ws://localhost:8080
   ```

3. Implement useWebSocket hook:

   ```jsx
   // src/hooks/useWebSocket.js
   const { connected } = useWebSocket("ws://localhost:8080", onUpdate);
   ```

4. Connect to dashboard:
   - Display connection status (green/red indicator)
   - Listen for document.created events
   - Listen for document.updated events
   - Refresh documents list in real-time

### Day 13: Edit History

1. Add `GET /api/documents/{docId}/history` endpoint
2. Create EditHistory component
3. Display in DocumentView modal
4. Show who edited what and when

### Day 14: Advanced Features

1. Full-text search (filter documents by content)
2. Export selected documents as ZIP
3. Advanced filtering UI (multi-select)
4. Keyboard shortcuts (Cmd+K search, Esc close modals)

### Phase 2 Deliverables

- [x] Real-time WebSocket updates
- [x] Connection status indicator
- [x] Edit history tracking
- [x] Document preview (embed in iframe)
- [x] Collaborative features (see who's editing)
- [x] Advanced UI/UX polish

---

## 📊 Phase 3: Scaling & PDF/Excel Support (2 weeks)

### Adding PDF Support

#### Backend

```php
// In UploadHandler.php, add PDF conversion
if ($ext === 'pdf') {
    // Option 1: Use Spatie/PdfToImage
    $pdf = new Pdf('/path/to/document.pdf');
    $pdf->saveImage('storage/cache/DOC_001_preview.png');

    // Option 2: Use native <embed> tag (simpler)
}
```

#### Frontend

```jsx
// In DocumentPreview.jsx
if (doc.fileType === "pdf") {
  return <embed src={doc.fileUrl} type="application/pdf" />;
}
```

### Adding .xlsx Support

#### Backend

```php
// In UploadHandler.php
if ($ext === 'xlsx') {
    // Use PhpSpreadsheet
    $reader = new \PhpOffice\PhpSpreadsheet\Reader\Xlsx();
    $spreadsheet = $reader->load($file['tmp_name']);

    // Store first sheet as HTML
    $html = $spreadsheet->getSheet(0)->to...();
}
```

#### Frontend

```jsx
// In DocumentPreview.jsx
if (doc.fileType === "xlsx") {
  return <div dangerouslySetInnerHTML={{ __html: doc.preview }} />;
}
```

### Performance & Scaling

1. Migrate to SQLite (see DATA_SCHEMA.md)
2. Add Redis caching for index
3. Implement pagination (50 docs per page)
4. S3 storage for large files
5. Archive old documents automatically

### Phase 3 Deliverables

- [x] PDF preview + full embed
- [x] Excel spreadsheet preview
- [x] Full-text search
- [x] Pagination
- [x] Performance optimized for 50k+ documents
- [x] SQLite database backend
- [x] Redis caching

---

## 📋 Development Environment Setup

### Prerequisites

```bash
# Check versions
php --version        # >= 7.4
node --version       # >= 14
npm --version        # >= 6
composer --version   # >= 2.0
```

### Frontend Development

```bash
cd frontend
npm install
npm run dev
# Opens: http://localhost:5173
```

### Backend Development

```bash
cd backend
php -S localhost:8000
# API available at: http://localhost:8000/api
```

### WebSocket Server

```bash
cd backend
composer install
php websocket_server.php
# WebSocket at: ws://localhost:8080
```

### Run All 3 Services Simultaneously

```bash
# Terminal 1: React dev server
cd frontend && npm run dev

# Terminal 2: PHP API server
cd backend && php -S localhost:8000

# Terminal 3: WebSocket server
cd backend && php websocket_server.php
```

---

## 🧪 Testing Workflow

### Manual Testing Sequence (Phase 1 MVP)

#### 1. Upload Test

```bash
cd test-files
# Create test.docx (use any .docx file)

# Upload
curl -X POST http://localhost:8000/api/documents/upload \
  -F "document=@test.docx" \
  -F "person=Alice Smith" \
  -F "subject=Employment test" \
  -F "remarks=Manual test upload"

# Response should show docId: DOC_000001
```

#### 2. Dashboard Test

1. Open http://localhost:5173
2. Verify document card appears
3. Verify all metadata displays correctly

#### 3. Filter Test

1. Upload 5-10 different documents
2. Test date range filter
3. Test person name filter
4. Test subject filter
5. Test combined filters

#### 4. Edit Test

1. Click "Edit" on a document
2. Change remarks & label color
3. Click "Save"
4. Verify changes reflect in card & list view

#### 5. View Test

1. Click on document card
2. Verify modal opens
3. Verify all tabs (Preview, Details, History) work
4. Close modal with X button

### Automated Testing (Phase 2)

```jsx
// src/__tests__/integration.test.js
describe("Document Management System", () => {
  test("Upload > Filter > Edit > View workflow", async () => {
    // 1. Upload document
    const formData = new FormData();
    formData.append("document", testFile);
    formData.append("person", "Test User");

    const response = await fetch("/api/documents/upload", {
      method: "POST",
      body: formData,
    });

    const { docId } = await response.json();

    // 2. Verify document in list
    const listResponse = await fetch("/api/documents?person=Test");
    const docs = await listResponse.json();
    expect(docs.length).toBeGreaterThan(0);

    // 3. Update document
    const updateResponse = await fetch(`/api/documents/${docId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ remarks: "Updated" }),
    });

    expect(updateResponse.ok).toBe(true);
  });
});
```

---

## 🔐 Security Checklist

### File Upload Security

- [ ] Whitelist file types (.docx, .pdf, .xlsx)
- [ ] Validate MIME type (not just extension)
- [ ] Enforce file size limit (50 MB)
- [ ] Scan for viruses (Phase 3: ClamAV integration)
- [ ] Store files outside web root
- [ ] Generate unique filenames (prevent overwrites)

### API Security

- [ ] Enable CORS only for your frontend domain
- [ ] Add rate limiting (100 requests/min per IP)
- [ ] Input validation on all fields
- [ ] SQL injection prevention (prepared statements when using DB)
- [ ] CSRF token for POST/PUT/DELETE (Phase 2)

### Authentication (Phase 2)

- [ ] User login/logout
- [ ] JWT tokens for API authentication
- [ ] Session management
- [ ] Role-based access control (viewer, editor, admin)

---

## 📦 Deployment Checklist

### Pre-Deployment

- [ ] All tests passing
- [ ] No console errors
- [ ] API responses correct
- [ ] WebSocket connection works
- [ ] File permissions set correctly (755 for dirs, 644 for files)

### Deployment Steps

```bash
# 1. Backend
cd backend
# Remove development files
rm -rf node_modules tests
# Run migrations (if using DB)
php migrate.php

# 2. Frontend
cd frontend
npm run build
# Outputs to dist/
# Upload dist/ contents to web server

# 3. Environment Config
# Update API_URL in frontend config
# Update database credentials (if applicable)
# Configure WebSocket server URL
```

### Production Checklist

- [ ] Enable HTTPS/SSL
- [ ] Set up automatic backups
- [ ] Configure logging
- [ ] Set up monitoring (response times, errors)
- [ ] Configure CDN for static assets
- [ ] Set up database backups (if applicable)

---

## 📝 Code Organization Tips

### File Structure Best Practices

```
frontend/
├── src/
│   ├── components/          # Reusable, presentational
│   │   ├── shared/          # Buttons, modals, inputs
│   │   ├── Dashboard/       # Feature-specific
│   │   └── DocumentView/
│   ├── hooks/               # Custom React hooks
│   ├── services/            # API calls, utilities
│   ├── context/             # Global state (if needed)
│   ├── styles/              # CSS/SCSS files
│   └── App.jsx
```

### Naming Conventions

- Components: PascalCase (Dashboard.jsx)
- Hooks: camelCase + "use" prefix (useDocuments.js)
- Files matching component: Filename = Component name
- CSS: ComponentName.css (colocate with component)

### Code Style

- Use functional components + hooks
- Keep components focused (single responsibility)
- Use descriptive variable names
- Comment complex logic
- Extract reusable logic into custom hooks

---

## 🐛 Troubleshooting

### Common Issues

#### "CORS error on upload"

```javascript
// Solution: Add CORS headers in PHP
header("Access-Control-Allow-Origin: http://localhost:5173");
```

#### "WebSocket connection refused"

```javascript
// Solution: Ensure WebSocket server is running
// Check: php websocket_server.php is executing
// Verify: ws://localhost:8080 is correct URL
```

#### "Documents not appearing after upload"

```javascript
// Solution: Check browser console for API errors
// Verify: /api/documents endpoint returns data from index.json
// Test: curl http://localhost:8000/api/documents
```

#### "Metadata not updating"

```javascript
// Solution: Verify file permissions on storage/ directory
chmod -R 755 storage/
// Verify: PUT request is sending JSON correctly
```

#### "Edit history not showing"

```javascript
// Solution: Verify edits array is populated in metadata
// Check: console.log(document.edits) in DevTools
```

---

## Next Steps

### Week 1-2: Start with Phase 1 MVP

1. Follow the daily breakdown above
2. Test each endpoint as you build
3. Deploy on local machine first

### Week 3: Real-time Features (Phase 2)

1. Implement WebSocket
2. Test real-time updates
3. Add edit history

### Week 4+: Scaling (Phase 3)

1. Add PDF/Excel support
2. Migrate to database (optional)
3. Performance optimization
4. Security hardening

### Learn as You Go

- **React**: Hooks, context, component composition
- **PHP**: File handling, JSON operations, WebSocket basics
- **WebSocket**: Real-time communication patterns
- **Testing**: Unit tests, integration tests, E2E tests

---

## Support Resources

- **React Docs**: https://react.dev/
- **PHP File Upload**: https://www.php.net/manual/en/features.file-upload.php
- **Ratchet WebSocket**: http://socketo.me/
- **Testing**: Jest (https://jestjs.io/), Vitest (https://vitest.dev/)

---

## Project Completion Estimate

| Phase     | Features                                | Timeline      | Difficulty      |
| --------- | --------------------------------------- | ------------- | --------------- |
| MVP       | Upload, Dashboard, Filters, Edit, View  | 2 weeks       | Medium          |
| Phase 2   | WebSocket, History, Search, Export      | 1 week        | Medium          |
| Phase 3   | PDF, Excel, Database migration, Scaling | 2-4 weeks     | Hard            |
| **Total** | **Complete System**                     | **5-8 weeks** | **Medium-Hard** |

---

**Ready to start? Begin with Phase 1 Week 1 Day 1 steps above! 🚀**
