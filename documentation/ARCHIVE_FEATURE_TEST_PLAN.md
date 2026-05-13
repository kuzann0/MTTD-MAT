# Archive Feature Testing Plan

## Current System Status

### Archived Documents (6 total)
- **DOC_000006** - Has isArchived: true, archivedDate: 2026-04-23T00:14:47.341Z
- **DOC_000007** - Has isArchived: true, archivedDate: 2026-04-22T23:50:18.497Z
- **DOC_000010** - Has isArchived: true, archivedDate: 2026-04-23T00:13:59.684Z
- **DOC_000011** - Has isArchived: true, archivedDate: 2026-04-23T00:11:01.106Z
- **DOC_000012** - Has isArchived: true, archivedDate: 2026-04-23T00:17:16.820Z
- **DOC_000014** - Has isArchived: true, archivedDate: 2026-04-23T01:19:29.894Z

### Active Documents (8 total)
- **DOC_000001** - John Smith_test.docx (Approved)
- **DOC_000002** - Available in system
- **DOC_000003** - Available in system
- **DOC_000004** - Available in system
- **DOC_000005** - Yush_FILE TEST 1.docx (Approved ✅✅✅)
- **DOC_000008** - Available in system
- **DOC_000009** - Available in system
- **DOC_000013** - Available in system

## Implementation Status

### ✅ Frontend Components
- [x] ArchivePage component exists and displays archived documents
- [x] DocumentView has archive/unarchive buttons
- [x] Archive API endpoints defined in api.js
- [x] useDocuments hook supports includeArchived parameter

### ⚠️ Backend Routes (NEEDS IMPLEMENTATION)
- [ ] POST /documents/{docId}/archive - Archive a document
- [ ] POST /documents/{docId}/unarchive - Unarchive a document
- [ ] GET /documents/archived - Get all archived documents
- [ ] GET /documents/{docId} - Get single document details
- [ ] GET /documents/{docId}/history - Get document history

### ⚠️ Backend Handlers (NEEDS UPDATE)
- [ ] DocumentFilter - Add archived document filtering
- [ ] UploadHandler - Ensure archived field not created on new uploads
- [ ] New ArchiveHandler - Archive/unarchive operations

## Test Cases

### Test 1: Archive Page Display
**Objective**: Verify that the Archive page displays all archived documents
**Steps**:
1. Start the application
2. Navigate to Archive page
3. Verify 6 archived documents are displayed:
   - DOC_000006
   - DOC_000007
   - DOC_000010
   - DOC_000011
   - DOC_000012
   - DOC_000014

**Expected Result**: All 6 archived documents appear in the Archive page

---

### Test 2: Dashboard Excludes Archived
**Objective**: Verify that the Dashboard shows only active documents
**Steps**:
1. Start the application
2. Go to Dashboard
3. Count documents displayed

**Expected Result**: Only 8 active documents are shown (DOC_000001-000005, 000008-000009, 000013)

---

### Test 3: Archive an Active Document
**Objective**: Test archiving DOC_000001 (John Smith_test.docx)
**Steps**:
1. Navigate to Dashboard
2. Open DOC_000001
3. Click "Archive" button
4. Confirm archive action
5. Verify document closes and dashboard refreshes
6. Navigate to Archive page
7. Verify DOC_000001 now appears in Archive

**Expected Result**: 
- Document successfully archived
- Dashboard shows 7 active documents
- Archive page shows 7 archived documents
- DOC_000001.json has isArchived: true and archivedDate set

---

### Test 4: Unarchive a Document
**Objective**: Test unarchiving DOC_000014
**Steps**:
1. Navigate to Archive page
2. Open DOC_000014
3. Click "Unarchive" button
4. Verify document closes and archive refreshes
5. Navigate to Dashboard
6. Verify DOC_000014 now appears in Dashboard

**Expected Result**:
- Document successfully unarchived
- Dashboard shows 9 active documents
- Archive page shows 5 archived documents
- DOC_000014.json has isArchived: false or field removed

---

### Test 5: View Archived Document Details
**Objective**: Verify archived documents can be viewed with full details
**Steps**:
1. Navigate to Archive page
2. Click on DOC_000006
3. Verify document preview loads
4. Check metadata (person, subject, label, etc.)
5. Verify archive timestamp is visible

**Expected Result**: Document details load correctly and archivedDate is displayed

---

### Test 6: Archive Multiple Documents
**Objective**: Test archiving DOC_000005 (Yush_FILE TEST 1.docx)
**Steps**:
1. Navigate to Dashboard
2. Open DOC_000005
3. Archive it
4. Navigate back to Dashboard
5. Verify 7 active documents remain
6. Navigate to Archive
7. Verify 7 archived documents shown

**Expected Result**: Documents can be archived sequentially

---

### Test 7: Filter by Archived Status
**Objective**: Verify API correctly filters documents
**Steps**:
1. Call API endpoint: GET /api/documents/archived
2. Verify response contains only documents with isArchived: true
3. Call API endpoint: GET /api/documents
4. Verify response contains only documents without isArchived or with isArchived: false

**Expected Result**: API correctly separates archived from active documents

---

### Test 8: Edit Archived Document
**Objective**: Verify archived documents can still be edited
**Steps**:
1. Navigate to Archive page
2. Open DOC_000006
3. Click Edit
4. Modify metadata (e.g., remarks, label)
5. Save changes
6. Verify changes persist

**Expected Result**: Archived documents can be modified, archivedDate is preserved

---

### Test 9: Document Count Consistency
**Objective**: Verify document counts match across views
**Steps**:
1. Count index.json totalDocs
2. Count GET /api/documents response (active only)
3. Count GET /api/documents/archived response
4. Verify: active + archived = totalDocs

**Expected Result**: Counts match and are consistent

---

## Test Data Summary

| Metric | Count |
|--------|-------|
| Total Documents | 14 |
| Archived Documents | 6 |
| Active Documents | 8 |
| Documented Types | docx |
| Approved Documents | ≥2 |

## Backend Implementation Notes

### Missing Archive Handler
```php
// src/handlers/ArchiveHandler.php
class ArchiveHandler {
  - archive($docId) - Set isArchived to true, add archivedDate
  - unarchive($docId) - Set isArchived to false or remove field
  - getArchived() - Return all documents with isArchived: true
}
```

### Missing Routes
```php
// Archive route
POST /documents/{docId}/archive

// Unarchive route  
POST /documents/{docId}/unarchive

// Get archived
GET /documents/archived
```

### DocumentFilter Updates
```php
// Add archive filtering
if (!empty($query['archived'])) {
  filter to include/exclude archived documents
}
```

## Manual Testing Commands

### Test Archive via API (using curl)
```bash
# Archive DOC_000005
curl -X POST http://localhost:8000/api/documents/DOC_000005/archive

# Unarchive DOC_000014
curl -X POST http://localhost:8000/api/documents/DOC_000014/unarchive

# Get archived documents
curl http://localhost:8000/api/documents/archived
```

### Test via Browser
1. Open http://localhost:3000 (Frontend)
2. Dashboard → Open any document → Archive button
3. Navigate to Archive page
4. Open archived document → Unarchive button

## Known Issues

1. **Backend routes not implemented** - Archive/unarchive endpoints will return 404
2. **DocumentFilter doesn't filter archived** - All documents returned regardless
3. **No validation** - Cannot distinguish archived from active on backend

## Success Criteria

- [ ] All 6 archived documents visible in Archive page
- [ ] All 8 active documents visible in Dashboard
- [ ] Can archive active documents
- [ ] Can unarchive archived documents
- [ ] Archived documents show archivedDate
- [ ] Document counts are consistent
- [ ] Archive operations update metadata files correctly
