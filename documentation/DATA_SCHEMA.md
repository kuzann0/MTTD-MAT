# Data Schema & Integration Guide

## Complete Data Models

### Document Metadata Schema (Flat-File JSON)

**File**: `storage/metadata/{docId}.json`

```json
{
  "docId": "DOC_000001",
  "filename": "Resume_John_Doe.docx",
  "fileType": "docx",
  "filePath": "/storage/documents/DOC_000001_Resume.docx",
  "uploadedDate": "2026-04-12T10:30:00Z",
  "person": "John Doe",
  "subject": "Employment",
  "remarks": "Updated skills section - Final version",
  "label": "Approved",
  "color": "#51CF66",
  "fileSize": 245000,
  "deleted": false,
  "edits": [
    {
      "timestamp": "2026-04-12T11:00:00Z",
      "field": "remarks",
      "oldValue": "Initial upload",
      "newValue": "Updated skills section",
      "editedBy": "admin"
    },
    {
      "timestamp": "2026-04-12T11:45:00Z",
      "field": "label",
      "oldValue": "Pending",
      "newValue": "Approved",
      "editedBy": "reviewer@company.com"
    }
  ]
}
```

### Master Index Schema (index.json)

**File**: `storage/index.json`

```json
{
  "totalDocs": 42,
  "lastUpdated": "2026-04-12T11:45:00Z",
  "documents": [
    {
      "docId": "DOC_000001",
      "filename": "Resume_John_Doe.docx",
      "uploadedDate": "2026-04-12T10:30:00Z",
      "date": "2026-04-12",
      "person": "John Doe",
      "subject": "Employment",
      "label": "Approved",
      "color": "#51CF66",
      "deleted": false
    },
    {
      "docId": "DOC_000002",
      "filename": "Report_Q2_2026.pdf",
      "uploadedDate": "2026-04-11T14:20:00Z",
      "date": "2026-04-11",
      "person": "Finance Team",
      "subject": "Financial Report",
      "label": "Under Review",
      "color": "#FFD93D",
      "deleted": false
    }
  ]
}
```

### WebSocket Message Format

#### Upload Event

```json
{
  "type": "document.created",
  "timestamp": "2026-04-12T10:30:00Z",
  "data": {
    "docId": "DOC_000001",
    "filename": "Resume.docx",
    "person": "John Doe",
    "subject": "Employment",
    "uploadedDate": "2026-04-12T10:30:00Z"
  }
}
```

#### Update Event

```json
{
  "type": "document.updated",
  "timestamp": "2026-04-12T11:00:00Z",
  "data": {
    "docId": "DOC_000001",
    "changes": [
      {
        "field": "remarks",
        "oldValue": "Initial",
        "newValue": "Updated"
      }
    ]
  }
}
```

#### Delete Event

```json
{
  "type": "document.deleted",
  "timestamp": "2026-04-12T12:00:00Z",
  "data": {
    "docId": "DOC_000001"
  }
}
```

---

## API Response Formats

### 1. Upload Response

```json
{
  "success": true,
  "docId": "DOC_000001",
  "message": "Document uploaded successfully",
  "metadata": {
    "docId": "DOC_000001",
    "filename": "Resume.docx",
    "uploadedDate": "2026-04-12T10:30:00Z",
    "person": "John Doe",
    "subject": "Employment",
    "label": "Pending"
  }
}
```

### 2. Get Documents (List) Response

```json
[
  {
    "docId": "DOC_000001",
    "filename": "Resume.docx",
    "uploadedDate": "2026-04-12T10:30:00Z",
    "date": "2026-04-12",
    "person": "John Doe",
    "subject": "Employment",
    "label": "Approved",
    "color": "#51CF66"
  },
  {
    "docId": "DOC_000002",
    "filename": "Report.pdf",
    "uploadedDate": "2026-04-11T14:20:00Z",
    "date": "2026-04-11",
    "person": "Finance",
    "subject": "Report",
    "label": "Pending",
    "color": "#FF6B6B"
  }
]
```

### 3. Get Single Document Response

```json
{
  "docId": "DOC_000001",
  "filename": "Resume.docx",
  "fileType": "docx",
  "uploadedDate": "2026-04-12T10:30:00Z",
  "person": "John Doe",
  "subject": "Employment",
  "remarks": "Final version",
  "label": "Approved",
  "color": "#51CF66",
  "edits": [
    {
      "timestamp": "2026-04-12T11:00:00Z",
      "field": "remarks",
      "oldValue": "Initial",
      "newValue": "Final version",
      "editedBy": "admin"
    }
  ]
}
```

### 4. Update Document Response

```json
{
  "success": true,
  "updatedDoc": {
    "docId": "DOC_000001",
    "remarks": "Updated remarks",
    "label": "Approved",
    "color": "#51CF66"
  },
  "timestamp": "2026-04-12T11:00:00Z"
}
```

### 5. Error Response

```json
{
  "error": "Document not found",
  "code": 404,
  "timestamp": "2026-04-12T11:00:00Z"
}
```

---

## Frontend-Backend Integration Points

### 1. Upload Flow Integration

**Frontend** → `POST /api/documents/upload`

```jsx
// React example
const handleUpload = async (file, metadata) => {
  const formData = new FormData();
  formData.append("document", file);
  formData.append("person", metadata.person);
  formData.append("subject", metadata.subject);
  formData.append("remarks", metadata.remarks);

  const response = await fetch("http://localhost:8000/api/documents/upload", {
    method: "POST",
    body: formData,
  });

  const result = await response.json();

  // Broadcast via WebSocket to all clients
  ws.send(
    JSON.stringify({
      type: "document.created",
      data: result.metadata,
    }),
  );
};
```

**Backend** → File stored + Metadata created + WebSocket broadcast

```php
// PHP UploadHandler broadcasts:
$this->broadcastEvent('document.created', $metadata);
// All connected clients receive update
```

### 2. Filtering Integration

**Frontend** → `GET /api/documents?dateFrom=...&person=...`

```jsx
const fetchDocuments = async (filters) => {
  const params = new URLSearchParams({
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
    person: filters.person,
    subject: filters.subject,
  });

  const response = await fetch(`http://localhost:8000/api/documents?${params}`);
  return response.json();
};
```

**Backend** → Loads index.json + applies filters + returns list

```php
// DocumentFilter::filter() queries index.json
// O(n) where n = total documents
// Fast for <10k documents
$filtered = $filter->filter($_GET);
```

### 3. Edit/Update Integration

**Frontend** → `PUT /api/documents/{docId}`

```jsx
const handleSave = async (docId, updates) => {
  const response = await fetch(`http://localhost:8000/api/documents/${docId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });

  const result = await response.json();

  // Dispatch local state update (optimistic)
  dispatch({
    type: "UPDATE_DOCUMENT",
    payload: result.updatedDoc,
  });
};
```

**Backend** → Updates metadata.json + logs edit + broadcasts

```php
// MetadataManager::updateDocument()
1. Load current metadata
2. Compare old vs new values
3. Create edit log entry
4. Update metadata.json
5. Update index.json
6. Broadcast 'document.updated' event
```

### 4. Real-Time Sync (WebSocket)

**Frontend** → Listen for events

```jsx
const { connected } = useWebSocket("ws://localhost:8080", (event) => {
  if (event.type === "document.created") {
    // Add to documents list
    setDocuments((prev) => [event.data, ...prev]);
  }

  if (event.type === "document.updated") {
    // Update in documents list
    setDocuments((prev) =>
      prev.map((doc) => (doc.docId === event.data.docId ? event.data : doc)),
    );
  }

  if (event.type === "document.deleted") {
    // Remove from documents list
    setDocuments((prev) =>
      prev.filter((doc) => doc.docId !== event.data.docId),
    );
  }
});
```

**Backend** → Broadcasts to all connected clients

```php
// WebSocketServer broadcasts message to all clients
foreach ($this->clients as $client) {
  $client->send(json_encode([
    'type' => $eventType,
    'data' => $eventData
  ]));
}
```

---

## File Storage Optimization Strategies

### Directory Layout

```
storage/
├── documents/
│   ├── DOC_000001_Resume.docx (original file)
│   ├── DOC_000002_Report.pdf
│   └── DOC_000003_Data.xlsx
├── metadata/
│   ├── DOC_000001.json (metadata + edit history)
│   ├── DOC_000002.json
│   └── DOC_000003.json
├── cache/
│   ├── DOC_000001_preview.png (first page preview)
│   ├── DOC_000002_preview.png
│   └── ...
├── archive/ (yearly backup)
│   └── 2025/
│       └── index.json (backup of old records)
└── index.json (master index, frequently accessed)
```

### File Naming Convention

```
{docId}_{PERSON_NAME}_{FILENAME}

Example: DOC_000042_Alice_Smith_Budget_Review_Q2_2026.docx
```

### Performance optimization for Large Datasets

#### Query Optimization

```php
// Bad: Loop through all 50k documents
foreach (glob(Config::$METADATA_PATH . '/*.json') as $file) {
    $doc = json_decode(file_get_contents($file));
    // Filter logic...
}

// Good: Load pre-built index
$index = json_decode(file_get_contents(Config::$INDEX_PATH));
// Filter in memory (O(n) instead of O(n) + I/O)
```

#### Caching Strategy

```php
// Cache index.json in APC/Redis
$cache->set('master_index', $index, 3600); // 1 hour TTL

// Invalidate cache on write
$cache->delete('master_index');
```

#### Archival Strategy

```php
// Move documents older than 1 year
if (time() - strtotime($doc['uploadedDate']) > 365 * 24 * 3600) {
    rename(
        Config::$DOCUMENTS_PATH . "/{$doc['docId']}",
        Config::$ARCHIVE_PATH . "/2025/{$doc['docId']}"
    );
}
```

---

## Testing Data Fixtures

### Sample Documents for Testing

```json
[
  {
    "docId": "DOC_000001",
    "filename": "Resume_John_Doe.docx",
    "person": "John Doe",
    "subject": "Employment",
    "uploadedDate": "2026-04-10T09:00:00Z",
    "remarks": "Complete resume"
  },
  {
    "docId": "DOC_000002",
    "filename": "Report_Q1_Summary.pdf",
    "person": "Finance Team",
    "subject": "Financial Report",
    "uploadedDate": "2026-04-09T14:30:00Z",
    "remarks": "Q1 Review Complete"
  },
  {
    "docId": "DOC_000003",
    "filename": "Budget_Proposal_2026.xlsx",
    "person": "CFO Office",
    "subject": "Budget",
    "uploadedDate": "2026-04-08T10:15:00Z",
    "remarks": "Requires Board Approval"
  }
]
```

### Test Cases Checklist

```
Upload Module:
  ✓ Upload .docx file
  ✓ Upload .pdf file
  ✓ Upload .xlsx file
  ✓ Reject invalid file type
  ✓ Reject oversized file (>50MB)
  ✓ Generate unique docId
  ✓ Create metadata.json
  ✓ Update index.json

Filtering Module:
  ✓ Filter by date range
  ✓ Filter by person (partial match)
  ✓ Filter by subject (partial match)
  ✓ Combine multiple filters
  ✓ Return sorted results (newest first)
  ✓ Exclude deleted documents

Edit Module:
  ✓ Update person field
  ✓ Update remarks field
  ✓ Update label color
  ✓ Log edit to history
  ✓ Return updated document
  ✓ Update index.json
  ✓ Broadcast WebSocket event

WebSocket Module:
  ✓ Connect to server
  ✓ Receive document.created event
  ✓ Receive document.updated event
  ✓ Receive document.deleted event
  ✓ Reconnect on disconnect
  ✓ Handle offline state gracefully

Frontend Integration:
  ✓ Upload triggers real-time dashboard update
  ✓ Edit broadcasts to all connected clients
  ✓ Filter results update correctly
  ✓ Color labels display correctly
  ✓ Edit history visible in document view
  ✓ WebSocket connection status indicator
```

---

## Database Migration Path (Future)

### When to Migrate from Flat Files

- **5,000+ documents**: Performance degradation
- **Concurrent edits**: Risk of file corruption
- **Need for transactions**: Multi-step operations
- **Team size >10**: Access control & auditing

### Migration to SQLite (Recommended for Phase 3)

**Schema**:

```sql
CREATE TABLE documents (
  id INTEGER PRIMARY KEY,
  doc_id VARCHAR(20) UNIQUE,
  filename VARCHAR(255),
  person VARCHAR(100),
  subject VARCHAR(100),
  remarks TEXT,
  label VARCHAR(50),
  color VARCHAR(7),
  file_type VARCHAR(10),
  file_path VARCHAR(500),
  uploaded_date TIMESTAMP,
  deleted BOOLEAN DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE edits (
  id INTEGER PRIMARY KEY,
  doc_id VARCHAR(20),
  field VARCHAR(50),
  old_value TEXT,
  new_value TEXT,
  edited_by VARCHAR(100),
  edited_at TIMESTAMP,
  FOREIGN KEY(doc_id) REFERENCES documents(doc_id)
);

CREATE INDEX idx_person ON documents(person);
CREATE INDEX idx_subject ON documents(subject);
CREATE INDEX idx_date ON documents(uploaded_date);
```

**Migration Script** (PHP):

```php
function migrateToSQLite() {
    $db = new PDO('sqlite:' . Config::$STORAGE_PATH . '/documents.db');
    $index = json_decode(file_get_contents(Config::$INDEX_PATH), true);

    foreach ($index['documents'] as $doc) {
        $metadata = json_decode(
            file_get_contents(Config::$METADATA_PATH . '/' . $doc['docId'] . '.json'),
            true
        );

        $stmt = $db->prepare('INSERT INTO documents ... VALUES (...)');
        $stmt->execute($metadata);

        // Insert edits
        foreach ($metadata['edits'] as $edit) {
            $editStmt = $db->prepare('INSERT INTO edits ... VALUES (...)');
            $editStmt->execute($edit);
        }
    }

    echo "Migration complete!\n";
}
```

---

## Summary checklist

- [ ] Create storage directory structure
- [ ] Implement UploadHandler.php
- [ ] Implement MetadataManager.php
- [ ] Implement DocumentFilter.php
- [ ] Create routes.php with all endpoints
- [ ] Test file upload + metadata creation
- [ ] Test filtering with sample data
- [ ] Test editing + history logging
- [ ] Set up WebSocket server
- [ ] Integrate WebSocket into React
- [ ] Test real-time updates
- [ ] Load test with 1000+ documents
- [ ] Security audit (file upload, input validation)
- [ ] Performance benchmark (query times)
