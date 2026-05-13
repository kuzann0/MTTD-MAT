# Archive Feature - Test Execution Guide

## Quick Reference Data

### Archived Documents (Ready to Test Unarchive)
```
DOC_000006  - PDF document (isArchived: true since 2026-04-23T00:14:47.341Z)
DOC_000007  - (isArchived: true since 2026-04-22T23:50:18.497Z)
DOC_000010  - (isArchived: true since 2026-04-23T00:13:59.684Z)
DOC_000011  - (isArchived: true since 2026-04-23T00:11:01.106Z)
DOC_000012  - (isArchived: true since 2026-04-23T00:17:16.820Z)
DOC_000014  - Kiro Futoshi_Colors.pdf (isArchived: true since 2026-04-23T01:19:29.894Z)
```

### Active Documents (Ready to Test Archive)
```
DOC_000001  - John Smith_test.docx (Approved, Label: #51CF66)
DOC_000002  - Kuzano_Marina Outline.pdf (Pending, Label: #FF6B6B)
DOC_000003  - Active in system
DOC_000004  - Active in system
DOC_000005  - Yush_FILE TEST 1.docx (Approved ✅✅✅, Label: #51CF66)
DOC_000008  - Active in system
DOC_000009  - Active in system
DOC_000013  - Active in system
```

---

## Test Scenario 1: Frontend UI Testing

### Prerequisites
- Frontend running on http://localhost:3000
- Backend running on http://localhost:8000
- Latest code deployed

### Step-by-Step UI Tests

#### 1A: View Dashboard (Active Documents)
```
1. Open http://localhost:3000 in browser
2. Dashboard loads automatically
3. Observe document cards displayed:
   - Should show 8 documents: DOC_000001-005, 008-009, 013
   - Should NOT show: DOC_000006-007, 010-012, 014 (archived)
```

**Verify:**
- [ ] Document count matches 8
- [ ] No archived documents visible
- [ ] Document cards display: filename, person, subject, label, color
- [ ] Loading state appears briefly then clears

---

#### 1B: Open Document Detail View
```
1. From Dashboard, click on DOC_000001 (John Smith_test.docx)
2. DocumentView modal opens
3. Verify tabs available:
   - Preview (shows document content)
   - Details (shows metadata)
   - History (shows edit history)
```

**Verify:**
- [ ] Modal opens without errors
- [ ] Document preview loads
- [ ] Metadata displays correctly
- [ ] History shows edits from 2026-04-12T13:19:42.820Z

---

#### 1C: Test Archive Button (Frontend Ready)
```
1. With DOC_000001 detail modal open
2. Look for "Archive" button in the modal
3. Click Archive button
4. Confirm dialog appears with message: "Are you sure you want to archive this document?"
5. Click "OK" to confirm
```

**Expected Behavior (if backend implemented):**
- [ ] Archive request sent to /api/documents/DOC_000001/archive
- [ ] Modal closes
- [ ] Dashboard refreshes
- [ ] Document count changes to 7
- [ ] DOC_000001 no longer visible

**Current Status:**
- ⚠️ May return 404 if backend endpoint not implemented

---

#### 1D: Navigate to Archive Page
```
1. From Dashboard, click "Archive" link (if available in navigation)
2. Archive page should load
3. View all archived documents
```

**Expected to See:**
- [ ] Archive page header with "Archive" title
- [ ] Document count showing: "6 archived"
- [ ] Grid/List view toggle buttons
- [ ] All 6 archived documents:
   - DOC_000006
   - DOC_000007
   - DOC_000010
   - DOC_000011
   - DOC_000012
   - DOC_000014

---

#### 1E: Test Unarchive Button
```
1. On Archive page, click DOC_000014 (Kiro Futoshi_Colors.pdf)
2. DocumentView modal opens
3. Look for "Unarchive" button (should replace Archive button)
4. Click Unarchive
```

**Expected Behavior (if backend implemented):**
- [ ] Unarchive request sent to /api/documents/DOC_000014/unarchive
- [ ] Modal closes
- [ ] Archive page refreshes
- [ ] Document count changes to: "5 archived"
- [ ] DOC_000014 disappears from Archive page
- [ ] Can navigate to Dashboard and verify DOC_000014 appears

---

#### 1F: Test Archive View Modes
```
1. On Archive page with 6 documents
2. Click Grid view button (if multiple view modes available)
3. Click List view button
4. Switch back to Grid view
```

**Expected:**
- [ ] Grid shows card layout
- [ ] List shows table/row layout
- [ ] All documents visible in both modes
- [ ] View preference persists (localStorage)

---

## Test Scenario 2: API Testing with cURL

### Prerequisites
- Backend running on http://localhost:8000
- cURL installed or use Postman

### 2A: Get All Documents (Active Only)
```bash
curl -X GET http://localhost:8000/api/documents \
  -H "Content-Type: application/json"
```

**Expected Response:**
```json
[
  {
    "docId": "DOC_000001",
    "filename": "John Smith_test.docx",
    "person": "John Smith",
    "subject": "Employee File - Initial Upload",
    "label": "Approved",
    "color": "#51CF66"
  },
  ... (7 more documents, total 8)
]
```

**Verify:**
- [ ] Status code: 200
- [ ] Contains exactly 8 documents
- [ ] No archived documents in response
- [ ] All 8 are: DOC_000001-005, 008-009, 013

---

### 2B: Get Archived Documents
```bash
curl -X GET http://localhost:8000/api/documents/archived \
  -H "Content-Type: application/json"
```

**Expected Response:**
```json
[
  {
    "docId": "DOC_000006",
    "filename": "...",
    "isArchived": true,
    "archivedDate": "2026-04-23T00:14:47.341Z"
  },
  ... (5 more archived docs)
]
```

**Verify:**
- [ ] Status code: 200 (if endpoint implemented)
- [ ] Contains exactly 6 documents
- [ ] All have isArchived: true
- [ ] All have archivedDate field

---

### 2C: Get Single Document Details
```bash
curl -X GET http://localhost:8000/api/documents/DOC_000001 \
  -H "Content-Type: application/json"
```

**Expected Response:**
```json
{
  "docId": "DOC_000001",
  "filename": "John Smith_test.docx",
  "uploadedDate": "2026-04-12T13:17:58.860Z",
  "person": "John Smith",
  "subject": "Employee File - Initial Upload",
  "remarks": "",
  "label": "Approved",
  "color": "#51CF66",
  "fileType": "docx",
  "edits": [...]
}
```

**Verify:**
- [ ] Status code: 200
- [ ] All metadata fields present
- [ ] No isArchived field (since DOC_000001 is active)
- [ ] Edit history includes changes from 2026-04-12

---

### 2D: Archive a Document (POST)
```bash
curl -X POST http://localhost:8000/api/documents/DOC_000001/archive \
  -H "Content-Type: application/json"
```

**Expected Response (if endpoint implemented):**
```json
{
  "success": true,
  "docId": "DOC_000001",
  "message": "Document archived successfully"
}
```

**Verify After:**
- [ ] Status code: 200 or 201
- [ ] Response has success: true
- [ ] File metadata/DOC_000001.json updated
- [ ] Verify with: `cat backend/storage/metadata/DOC_000001.json | grep isArchived`
- [ ] index.json totalDocs remains 14
- [ ] Can retrieve with GET /api/documents/archived

---

### 2E: Unarchive a Document (POST)
```bash
curl -X POST http://localhost:8000/api/documents/DOC_000014/unarchive \
  -H "Content-Type: application/json"
```

**Expected Response:**
```json
{
  "success": true,
  "docId": "DOC_000014",
  "message": "Document unarchived successfully"
}
```

**Verify After:**
- [ ] Status code: 200
- [ ] Response has success: true
- [ ] File metadata/DOC_000014.json has isArchived: false or field removed
- [ ] No longer in GET /api/documents/archived response
- [ ] Appears in regular GET /api/documents response

---

## Test Scenario 3: Metadata File Verification

### 3A: Check Active Document Structure
```bash
# View DOC_000001 (active document)
cat backend/storage/metadata/DOC_000001.json
```

**Should contain:**
```json
{
  "docId": "DOC_000001",
  "filename": "John Smith_test.docx",
  "uploadedDate": "...",
  "person": "John Smith",
  ...
  // NO "isArchived" or "archivedDate" fields
}
```

---

### 3B: Check Archived Document Structure
```bash
# View DOC_000014 (archived document)
cat backend/storage/metadata/DOC_000014.json
```

**Should contain:**
```json
{
  "docId": "DOC_000014",
  ...
  "isArchived": true,
  "archivedDate": "2026-04-23T01:19:29.894Z"
}
```

---

### 3C: Verify Index File
```bash
# Check total document count
cat backend/storage/index.json | jq '.totalDocs'
```

**Should show:**
```
14
```

---

## Test Scenario 4: Data Consistency Checks

### 4A: Count Active vs Archived
```bash
# Count archived in metadata
grep -l "isArchived" backend/storage/metadata/*.json | wc -l
# Expected: 6 files

# Count active (no isArchived)
grep -L "isArchived" backend/storage/metadata/*.json | wc -l
# Expected: 8 files

# Total should be 14
```

---

### 4B: Verify All Archived Have Dates
```bash
# Check all archived have archivedDate
grep -l "isArchived.*true" backend/storage/metadata/*.json | \
  while read f; do grep -c "archivedDate" "$f"; done | \
  grep -c "1"
# Should print 6
```

---

### 4C: Verify No Future Dates
```bash
# Check archivedDate values are not in future
# All should be dates before 2026-04-23
grep "archivedDate" backend/storage/metadata/*.json
```

**Expected:**
```
DOC_000006: 2026-04-23T00:14:47.341Z
DOC_000007: 2026-04-22T23:50:18.497Z
DOC_000010: 2026-04-23T00:13:59.684Z
DOC_000011: 2026-04-23T00:11:01.106Z
DOC_000012: 2026-04-23T00:17:16.820Z
DOC_000014: 2026-04-23T01:19:29.894Z
```

---

## Test Scenario 5: Edge Cases

### 5A: Archive Already Archived Document
```bash
# Try archiving DOC_000006 (already archived)
curl -X POST http://localhost:8000/api/documents/DOC_000006/archive \
  -H "Content-Type: application/json"
```

**Expected:**
- [ ] Either idempotent (succeeds) or returns 409 Conflict
- [ ] archivedDate updates or remains unchanged

---

### 5B: Unarchive Already Active Document
```bash
# Try unarchiving DOC_000001 (already active)
curl -X POST http://localhost:8000/api/documents/DOC_000001/unarchive \
  -H "Content-Type: application/json"
```

**Expected:**
- [ ] Either idempotent (succeeds) or returns 409 Conflict
- [ ] Document remains unchanged

---

### 5C: Archive Non-Existent Document
```bash
curl -X POST http://localhost:8000/api/documents/DOC_999999/archive \
  -H "Content-Type: application/json"
```

**Expected:**
- [ ] Status code: 404
- [ ] Error message: "Document not found"

---

### 5D: Filter with No Results
```bash
# Get archived documents when none exist
# (If all have been unarchived)
curl -X GET http://localhost:8000/api/documents/archived
```

**Expected:**
- [ ] Status code: 200
- [ ] Empty array: []

---

## Test Results Template

### Run Date: _____________
### Tester: _____________

| Test Case | Status | Notes |
|-----------|--------|-------|
| 1A: Dashboard shows 8 active docs | ☐ Pass ☐ Fail | |
| 1B: Open document detail | ☐ Pass ☐ Fail | |
| 1C: Archive button visible | ☐ Pass ☐ Fail | |
| 1D: Archive page shows 6 docs | ☐ Pass ☐ Fail | |
| 1E: Unarchive button works | ☐ Pass ☐ Fail | |
| 2A: GET /documents returns 8 | ☐ Pass ☐ Fail | |
| 2B: GET /documents/archived returns 6 | ☐ Pass ☐ Fail | |
| 2C: GET /documents/{id} works | ☐ Pass ☐ Fail | |
| 2D: POST archive endpoint works | ☐ Pass ☐ Fail | |
| 2E: POST unarchive endpoint works | ☐ Pass ☐ Fail | |
| 3A: Active doc has no isArchived | ☐ Pass ☐ Fail | |
| 3B: Archived doc has isArchived | ☐ Pass ☐ Fail | |
| 4A: 6 archived + 8 active = 14 total | ☐ Pass ☐ Fail | |
| 5A: Re-archive doesn't break | ☐ Pass ☐ Fail | |

---

## Common Issues & Debugging

### Issue: Archive button not visible
**Check:**
- [ ] Frontend code includes button
- [ ] DocumentView.jsx imports and renders button
- [ ] Button not hidden by CSS

### Issue: 404 on archive endpoint
**Check:**
- [ ] routes.php includes archive route pattern
- [ ] ArchiveHandler class exists
- [ ] POST route pattern matches

### Issue: Database inconsistency
**Check:**
- [ ] Both metadata file AND index.json updated
- [ ] No orphaned files
- [ ] All 14 documents accounted for

### Issue: View doesn't update after archive
**Check:**
- [ ] Frontend calls refetch() after archive
- [ ] API returns updated document list
- [ ] Cache is cleared

---

## Implementation Checklist

Before testing, ensure:
- [ ] Backend ArchiveHandler class implemented
- [ ] routes.php includes archive/unarchive routes  
- [ ] DocumentFilter supports archived filtering
- [ ] Frontend archive button added to DocumentView
- [ ] API calls implemented in api.js
- [ ] localStorage for archive view mode
- [ ] Error handling for archive failures
- [ ] Metadata files have isArchived and archivedDate
- [ ] index.json properly tracks archived docs

