# Monitoring and Tracking For Digital Documents (MTDD)

## Technical Architecture & Implementation Guide

---

## 1. HIGH-LEVEL SYSTEM ARCHITECTURE

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENT-SIDE (React)                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Dashboard    │  Filters    │  DocumentView  │  Edit  │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         WebSocket Manager (Real-time Updates)        │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │    Document Parser (via FileReader API)              │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            │
                    WebSocket & HTTP
                            │
┌─────────────────────────────────────────────────────────────┐
│                   SERVER-SIDE (PHP)                          │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Upload Handler  │  Edit Manager  │  Metadata API    │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │   WebSocket Handler (Broadcast Changes)              │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  File Storage (documents/, metadata/)                │   │
│  │  JSON Index  (flat-file database alternative)        │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            │
            ┌───────────────┴───────────────┐
            │                               │
        storage/                       logs/
      (flat .json)                 (.json)
```

### Data Flow Architecture

1. **Upload Flow**: User → React Upload → HTTP POST (PHP) → Store File + Metadata → Broadcast via WebSocket
2. **View Flow**: User selects document → React fetches metadata → HTTP GET → Render view
3. **Edit Flow**: User clicks edit → Edit modal → HTTP PUT → Update metadata → WebSocket broadcast
4. **Filter Flow**: User filters (date/person/subject) → React queries → HTTP GET (filtered list) → Display results

### Communication Protocols

- **HTTP**: File uploads, metadata queries, edits
- **WebSocket**: Real-time change notifications, collaborative document updates
- **JSON**: All data serialization (no database)

---

## 2. REACT COMPONENT BREAKDOWN

### Core Component Structure

```
App.jsx (Main Container)
├── Header (Navigation & Branding)
├── Dashboard (Main View)
│   ├── DocumentGrid / DocumentTable
│   │   └── DocumentCard (Individual entry)
│   └── Metadata Display (labels, remarks, person, date)
├── Filters (Sidebar/Top Bar)
│   ├── DateRangeFilter
│   ├── PersonFilter
│   └── SubjectFilter
├── DocumentView (Modal/Full-page)
│   ├── DocumentPreview (iframe or canvas for .docx)
│   ├── MetadataPanel
│   └── RemarksPanel
├── EditModule (Modal)
│   ├── MetadataForm (editable person, subject, label)
│   ├── RemarksEditor
│   └── LabelColorPicker
└── WebSocketManager (Context/Hook)
    └── Handles real-time updates
```

### Component Responsibilities

| Component            | Purpose                             | Props                       | State                            |
| -------------------- | ----------------------------------- | --------------------------- | -------------------------------- |
| **Dashboard**        | Display all documents in grid/table | `documents`, `filters`      | `selectedDoc`, `viewMode`        |
| **Filters**          | Faceted filtering UI                | `onFilter` callback         | `dateRange`, `person`, `subject` |
| **DocumentCard**     | Single entry preview                | `doc`, `onSelect`, `onEdit` | None (stateless)                 |
| **DocumentView**     | Full document + metadata panel      | `document`                  | `isOpen`, `tabActive`            |
| **EditModule**       | In-place metadata editing (SLOE)    | `document`, `onSave`        | `formData`, `errors`             |
| **WebSocketManager** | Real-time connection handler        | `serverUrl`                 | `connected`, `notifications`     |
| **MetadataPanel**    | Display doc metadata                | `document`                  | None (stateless)                 |
| **RemarksPanel**     | Comments/notes on document          | `remarks`, `onAdd`          | `newRemark`                      |
| **LabelColorPicker** | Color-coded labels                  | `labels`, `onSelect`        | `selectedColor`                  |

### Custom Hooks

- `useWebSocket(url)` - Manage WebSocket connection & subscriptions
- `useDocuments(filters)` - Fetch documents with filtering
- `useLocalStorage(key)` - Persist filter preferences
- `useDocumentMetadata(docId)` - Fetch/cache single document metadata

---

## 3. PHP BACKEND ENDPOINTS & LOGIC

### REST API Endpoints

#### Document Upload

```
POST /api/documents/upload
├── Accepts: multipart/form-data (.docx, .pdf, .xlsx)
├── Metadata: person, subject, date, remarks
├── Response: { docId, filename, timestamp, metadata }
└── Action: Store file, create metadata.json, broadcast via WebSocket
```

#### Get All Documents (with filters)

```
GET /api/documents
├── Query Params: ?dateFrom=X&dateTo=Y&person=Z&subject=Q
├── Response: [ { docId, filename, person, subject, date, label, remarks } ]
└── Action: Read from metadata index, filter, return
```

#### Get Single Document

```
GET /api/documents/{docId}
├── Response: { docId, filename, fileUrl, metadata, editHistory }
└── Action: Fetch metadata + edit history
```

#### Update Document Metadata (SLOE Edit)

```
PUT /api/documents/{docId}
├── Body: { person, subject, remarks, label, color }
├── Response: { success, updatedDoc, timestamp }
└── Action: Update metadata.json, log edit, broadcast via WebSocket
```

#### Get Document History

```
GET /api/documents/{docId}/history
├── Response: [ { timestamp, field, oldValue, newValue, editedBy } ]
└── Action: Return edit log
```

#### Delete Document

```
DELETE /api/documents/{docId}
├── Response: { success, deletedId }
└── Action: Mark as deleted in metadata (soft delete), broadcast
```

### Backend Project Structure

```
backend/
├── config.php (settings, paths, WebSocket server)
├── handlers/
│   ├── UploadHandler.php (validates, stores .docx/.pdf/.xlsx)
│   ├── MetadataManager.php (CRUD for metadata)
│   ├── DocumentFilter.php (query metadata index)
│   └── EditLogger.php (track changes)
├── websocket/
│   ├── WebSocketServer.php (Ratchet-based)
│   └── BroadcastManager.php (notify clients)
├── routes.php (API routing)
├── index.php (entry point)
└── storage/
    ├── documents/ (uploaded .docx/.pdf/.xlsx files)
    ├── metadata/ (individual document metadata)
    └── index.json (master index for fast queries)
```

---

## 4. DATA HANDLING STRATEGY (No Database)

### Flat-File Storage Model

#### File Structure

```
storage/
├── documents/
│   ├── DOC_001_Resume.docx
│   ├── DOC_002_Report.PDF
│   └── DOC_003_Data.xlsx
├── metadata/
│   ├── DOC_001.json
│   ├── DOC_002.json
│   └── DOC_003.json
└── index.json (master index for fast searches)
```

#### Metadata Format (per document)

```json
{
  "docId": "DOC_001",
  "filename": "Resume.docx",
  "uploadedDate": "2026-04-12T10:30:00Z",
  "person": "John Doe",
  "subject": "Employment",
  "remarks": "Updated skills section",
  "label": "Pending Review",
  "color": "#FF6B6B",
  "fileType": "docx",
  "filePath": "/storage/documents/DOC_001_Resume.docx",
  "edits": [
    {
      "timestamp": "2026-04-12T11:00:00Z",
      "field": "remarks",
      "oldValue": "Initial upload",
      "newValue": "Updated skills section",
      "editedBy": "admin"
    }
  ]
}
```

#### Master Index (index.json)

```json
{
  "totalDocs": 3,
  "lastUpdated": "2026-04-12T11:15:00Z",
  "documents": [
    {
      "docId": "DOC_001",
      "filename": "Resume.docx",
      "person": "John Doe",
      "subject": "Employment",
      "date": "2026-04-12",
      "label": "Pending Review",
      "color": "#FF6B6B"
    }
  ]
}
```

### Performance Optimization for Flat Files

- **Index-based queries**: Load `index.json` for searches (O(n) read, not O(n²))
- **Lazy metadata loading**: Full metadata only when document opened
- **File locking**: Use `flock()` during writes to prevent corruption
- **Auto-cleanup**: Archive old documents to `archive/` yearly

### Scalability Limits

- **Up to ~5,000 documents**: Suitable for flat-file approach
- **Beyond 5,000**: Consider migration to SQLite or PostgreSQL

---

## 5. EXAMPLE WORKFLOW: UPLOAD → EDIT → FILTER → VIEW

### Step 1: Upload .docx

```
1. User clicks "Upload Document"
2. React Upload Modal opens
3. User selects .docx, enters:
   - Person: "Alice Smith"
   - Subject: "Budget Review"
   - Remarks: "Q2 Financial Report"
4. Frontend validates, sends HTTP POST /api/documents/upload
5. PHP Backend:
   - Validates file type (whitelist: .docx, .pdf, .xlsx)
   - Generates unique docId: "DOC_042"
   - Stores file: storage/documents/DOC_042_Budget.docx
   - Creates metadata JSON: storage/metadata/DOC_042.json
   - Updates index.json
   - Emits WebSocket event: "document.created"
6. React WebSocketManager receives event
7. Dashboard re-fetches documents list & displays new entry
```

### Step 2: Edit Metadata (SLOE)

```
1. User sees new document in Dashboard
2. Clicks "Edit" button on DOC_042
3. EditModule opens with form:
   - Person: "Alice Smith" [editable]
   - Subject: "Budget Review" [editable]
   - Remarks: "Q2 Financial Report" [editable]
   - Label Color: [color picker]
4. User changes:
   - Remarks: "Q2 Financial Report — COMPLETED"
   - Label: "Approved" / Color: "#51CF66"
5. Clicks "Save"
6. React sends HTTP PUT /api/documents/DOC_042
7. PHP Backend:
   - Loads DOC_042.json
   - Updates remarks & label
   - Logs edit to edits array with timestamp
   - Emits WebSocket event: "document.updated"
8. All connected clients receive update, Dashboard reflects changes
```

### Step 3: Filter by Metadata

```
1. User opens Filters sidebar
2. Selects:
   - Date Range: "2026-04-01 to 2026-04-30"
   - Person: "Alice Smith"
   - Subject: "Budget"
3. React sends HTTP GET /api/documents?dateFrom=...&person=...&subject=...
4. PHP Backend:
   - Loads index.json
   - Loops through documents, matches filters
   - Returns filtered list (1-2 docs matching Alice + Budget)
5. Dashboard displays only matching entries
```

### Step 4: View Full Document

```
1. User clicks document card (DOC_042)
2. DocumentView Modal opens
3. React fetches full metadata + file URL
4. Frontend displays:
   - Document preview (iframe with .docx converted to HTML via server)
   - Metadata panel (Person, Subject, Date, Color Label)
   - Remarks section with edit history
   - "Edit" button to modify metadata
5. User can view change history, see who edited what and when
```

---

## 6. EXTENSIBILITY & ROADMAP

### Adding PDF Support

```
Current: Accepts .pdf, needs conversion
Solution:
1. Add pdf2image library (PHP: Spatie\PdfToImage)
2. Convert PDF first page to PNG preview
3. Allow full PDF embed in DocumentView (native <embed>)
4. Update UploadHandler.php to validate MIME type: application/pdf
5. No UI changes needed (module system handles all types equally)
```

### Adding .xlsx Support

```
Current: Accepts .xlsx, needs parsing
Solution:
1. Add PhpSpreadsheet library
2. Read .xlsx as CSV or JSON rows for preview
3. Store tabular data in metadata for filtering by sheet/row content
4. Display spreadsheet as HTML table in DocumentView
5. Edit module: Allow cell-level remarks (optional)
6. Filtering: Add "Sheet" and "Row" filters
```

### Adding Collaborative Features

```
1. WebSocket: Broadcast all edits in real-time (done)
2. Add user/session tracking (editedBy field)
3. Conflict resolution: Last-write-wins (or flag conflicts)
4. Audit trail: Full change history (already logged)
5. Permissions: Role-based document access (admin/viewer/editor)
```

### Adding Full-Text Search

```
1. Index document content on upload (extract from .docx/.pdf)
2. Store searchable text in metadata.json: "content" field
3. Add search endpoint:
   GET /api/documents/search?q=keyword
4. Frontend Search Bar filters by content + metadata
```

### Scaling Beyond Flat Files

```
Migration Path:
1. SQLite: Drop-in replacement (10k+ docs, simple queries)
   - Migrate: Convert JSON files to SQLite tables
   - Performance: Same speed, better concurrency
2. PostgreSQL: For large teams (50k+ docs)
   - Add user authentication & permissions
   - Add full-text search integration
   - Consider S3 for file storage
```

### Dashboard Enhancements

```
1. Statistics Panel: Total docs, docs per person, activity timeline
2. Export: Bulk download filtered documents as ZIP
3. Sharing: Generate shareable links (token-based)
4. Collaboration: Real-time cursor position in shared documents
5. Notifications: Email alerts on document edits
```

---

## IMPLEMENTATION PRIORITY

### Phase 1 (MVP - 2 weeks)

- ✓ React Dashboard + DocumentCard
- ✓ Upload endpoint + file storage
- ✓ Metadata display
- ✓ Basic filters (person, subject, date)
- ✓ Edit metadata modal
- ✓ Document preview (HTML embed)

### Phase 2 (Enhanced - 1 week)

- ✓ WebSocket real-time updates
- ✓ Edit history tracking
- ✓ Color label system
- ✓ Remarks/comments
- ✓ Full-page document view

### Phase 3 (Advanced - 2 weeks)

- ✓ PDF preview + .xlsx table view
- ✓ Full-text search
- ✓ Advanced filtering (multi-select)
- ✓ Export/bulk download
- ✓ User authentication & roles

---

## Quick Start Commands

### Frontend (React + Vite)

```bash
npm install
npm run dev
```

### Backend (PHP Local Server)

```bash
cd backend
php -S localhost:8000
# Or use: php -r "http_build_query($_POST)" | http://localhost:8000
```

### WebSocket Server

```bash
cd backend/websocket
composer require cboden/ratchet
php server.php  # Runs on ws://localhost:8080
```
