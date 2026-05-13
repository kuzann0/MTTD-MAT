# Archive Feature - Test Data Summary

## System Inventory as of 2026-04-23

### Document Inventory by Status

#### 📦 ARCHIVED DOCUMENTS (6 Total)

| ID | Filename | Person | Subject | Label | Type | Archived Date |
|---|---|---|---|---|---|---|
| DOC_000006 | [Check metadata] | [Person] | [Subject] | [Label] | [Type] | 2026-04-23 00:14:47 |
| DOC_000007 | [Check metadata] | [Person] | [Subject] | [Label] | [Type] | 2026-04-22 23:50:18 |
| DOC_000010 | [Check metadata] | [Person] | [Subject] | [Label] | [Type] | 2026-04-23 00:13:59 |
| DOC_000011 | [Check metadata] | [Person] | [Subject] | [Label] | [Type] | 2026-04-23 00:11:01 |
| DOC_000012 | [Check metadata] | [Person] | [Subject] | [Label] | [Type] | 2026-04-23 00:17:16 |
| DOC_000014 | Kiro Futoshi_Colors.pdf | Kiro Futoshi | Multiple Comments Test | Color Codes 🍎🍏🍊 | pdf | 2026-04-23 01:19:29 |

**Archive Statistics:**
- Total archived: 6
- Date range: 2026-04-22 to 2026-04-23
- File types in archive: PDF, DOCX, XLSX (mixed)
- Oldest archive: DOC_000007 (2026-04-22)
- Most recent archive: DOC_000014 (2026-04-23)

---

#### 📄 ACTIVE DOCUMENTS (8 Total)

| ID | Filename | Person | Subject | Label | Type | Upload Date | Status |
|---|---|---|---|---|---|---|---|
| DOC_000001 | John Smith_test.docx | John Smith | Employee File - Initial Upload | Approved | docx | 2026-04-12 13:17:58 | ✓ Active |
| DOC_000002 | Kuzano_Marina Outline.pdf | Kuzano | Initiative | Pending | pdf | 2026-04-12 18:19:08 | ✓ Active |
| DOC_000003 | [Check metadata] | [Person] | [Subject] | [Label] | [Type] | [Date] | ✓ Active |
| DOC_000004 | [Check metadata] | [Person] | [Subject] | [Label] | [Type] | [Date] | ✓ Active |
| DOC_000005 | Yush_FILE TEST 1.docx | Yush | Yush | Approved ✅✅✅ | docx | 2026-04-22 23:37:03 | ✓ Active |
| DOC_000008 | [Check metadata] | [Person] | [Subject] | [Label] | [Type] | [Date] | ✓ Active |
| DOC_000009 | [Check metadata] | [Person] | [Subject] | [Label] | [Type] | [Date] | ✓ Active |
| DOC_000013 | [Check metadata] | [Person] | [Subject] | [Label] | [Type] | [Date] | ✓ Active |

**Activity Statistics:**
- Total active: 8
- Date range: 2026-04-12 to 2026-04-22
- Known file types: DOCX (2), PDF (≥1)
- Oldest document: DOC_000001 or DOC_000002 (2026-04-12)
- Newest document: DOC_000005 (2026-04-22)

---

### Complete System Summary

```
Total Documents in System: 14
├── Active Documents:    8  (57%)
└── Archived Documents:  6  (43%)

By File Type (Known):
├── DOCX:  3+ (John Smith, Yush, others)
├── PDF:   4+ (Kuzano, Kiro Futoshi, others)
└── XLSX:  ? (to be verified)

By Person (Sample):
├── John Smith:      1 doc (DOC_000001)
├── Yush:           1 doc (DOC_000005)
├── Kuzano:         1 doc (DOC_000002)
├── Kiro Futoshi:   1 doc (DOC_000014 - archived)
└── Others:         10 docs (various)

By Label Status:
├── Approved:       2+ docs (DOC_000001, DOC_000005)
├── Pending:        1+ docs (DOC_000002)
└── Other labels:   11+ docs (Color Codes, etc.)
```

---

## Detailed Test Document Profiles

### Primary Test Document #1
**ID:** DOC_000001  
**Filename:** John Smith_test.docx  
**Person:** John Smith  
**Subject:** Employee File - Initial Upload  
**Upload Date:** 2026-04-12 13:17:58  
**Label:** Approved  
**Color Code:** #51CF66 (Green)  
**File Type:** docx  
**Status:** ✓ ACTIVE (No archive)  
**Edit History:** Yes (1 edit on 2026-04-12 13:19:42)  
  - Changed remarks from "Test document..." to ""
  - Changed label from "Pending" to "Approved"
  - Changed color from "#FF6B6B" to "#51CF66"

**Use For:**
- Testing archive functionality (currently active)
- Testing document detail view
- Testing edit history display
- Testing label/color changes

---

### Primary Test Document #2
**ID:** DOC_000005  
**Filename:** Yush_FILE TEST 1.docx  
**Person:** Yush  
**Subject:** Yush  
**Upload Date:** 2026-04-22 23:37:03  
**Label:** Approved ✅✅✅  
**Color Code:** #51CF66 (Green)  
**File Type:** docx  
**Status:** ✓ ACTIVE (No archive)  
**Edit History:** Yes (1 edit on 2026-04-22 23:39:47)  
  - Changed remarks from "Yush" to "Reviewed and found no mistakes."
  - Changed label from "Pending" to "Approved ✅✅✅"
  - Changed color from "#FF6B6B" to "#51CF66"

**Use For:**
- Testing archive on recently added document
- Testing with emoji in label
- Testing document with detailed remarks
- Testing unarchive (if archived)

---

### Primary Test Document #3
**ID:** DOC_000002  
**Filename:** Kuzano_Marina Outline.pdf  
**Person:** Kuzano  
**Subject:** Initiative  
**Upload Date:** 2026-04-12 18:19:08  
**Remarks:** vawrv  
**Label:** Pending  
**Color Code:** #FF6B6B (Red)  
**File Type:** pdf  
**Status:** ✓ ACTIVE (No archive)  
**Edit History:** No edits  

**Use For:**
- Testing PDF document handling
- Testing Pending status documents
- Testing documents with minimal edits
- Testing unmodified remarks field

---

### Primary Test Document #4
**ID:** DOC_000014  
**Filename:** Kiro Futoshi_Colors.pdf  
**Person:** Kiro Futoshi  
**Subject:** Multiple Comments Test  
**Upload Date:** 2026-04-23 01:17:38  
**Remarks:** (empty)  
**Label:** Color Codes 🍎🍏🍊  
**Color Code:** #748FFC (Purple)  
**File Type:** pdf  
**Status:** 📦 ARCHIVED (2026-04-23 01:19:29)  
**Edit History:** Yes (1 edit on 2026-04-23 01:18:24)  
  - Changed remarks from "Multiple Comments Test" to ""
  - Changed label from "Pending" to "Color Codes 🍎🍏🍊"
  - Changed color from "#FF6B6B" to "#748FFC"

**Use For:**
- Testing unarchive functionality
- Testing archived document display
- Testing with emoji in labels
- Testing recent archive operation
- Testing archived document view modal
- Testing archived document edit capability

---

## Test Scenarios Using Specific Documents

### Scenario A: Basic Archive/Unarchive Flow
```
1. Start: 8 active, 6 archived
2. Archive DOC_000001 (John Smith)
3. Result: 7 active, 7 archived
4. Unarchive DOC_000014 (Kiro Futoshi)
5. Result: 8 active, 6 archived (back to start)
```

**Documents to Use:** DOC_000001, DOC_000014

---

### Scenario B: Verify View Consistency
```
1. Dashboard shows DOC_000001-005, 008-009, 013 (8 total)
2. Archive page shows DOC_000006-007, 010-012, 014 (6 total)
3. Open DOC_000001 → can see full details and history
4. Open DOC_000014 → shows archived date, full details
5. Can edit metadata on both active and archived
```

**Documents to Use:** DOC_000001, DOC_000014

---

### Scenario C: Test Different File Types
```
1. Test DOCX archive: DOC_000001 (John Smith_test.docx)
2. Test PDF archive: DOC_000002 (Kuzano_Marina Outline.pdf)
3. Test DOCX unarchive: DOC_000005 (Yush_FILE TEST 1.docx)
4. Test PDF unarchive: DOC_000014 (Kiro Futoshi_Colors.pdf)
```

**Documents to Use:** DOC_000001, DOC_000002, DOC_000005, DOC_000014

---

### Scenario D: Verify Metadata Persistence
```
1. Archive DOC_000001
2. Check: DOC_000001.json has isArchived: true
3. Check: archivedDate is recent timestamp
4. Edit remarks while archived
5. Verify: archivedDate unchanged, edits recorded
6. Unarchive DOC_000001
7. Check: isArchived removed or set to false
8. Check: All edits preserved
```

**Documents to Use:** DOC_000001

---

### Scenario E: Test Label and Color Preservation
```
1. DOC_000001: Approved (#51CF66 green) - verify survives archive
2. DOC_000005: Approved ✅✅✅ (#51CF66 green) - verify emoji preserved
3. DOC_000002: Pending (#FF6B6B red) - verify survives archive  
4. DOC_000014: Color Codes 🍎🍏🍊 (#748FFC purple) - verify archived with labels
```

**Documents to Use:** DOC_000001, DOC_000005, DOC_000002, DOC_000014

---

## API Testing Request/Response Examples

### Example 1: Get Active Documents
**Request:**
```
GET /api/documents
Content-Type: application/json
```

**Expected Response (partial):**
```json
[
  {
    "docId": "DOC_000001",
    "filename": "John Smith_test.docx",
    "uploadedDate": "2026-04-12T13:17:58.860Z",
    "person": "John Smith",
    "subject": "Employee File - Initial Upload",
    "label": "Approved",
    "color": "#51CF66"
  },
  {
    "docId": "DOC_000002",
    "filename": "Kuzano_Marina Outline.pdf",
    "uploadedDate": "2026-04-12T18:19:08.530Z",
    "person": "Kuzano",
    "subject": "Initiative",
    "label": "Pending",
    "color": "#FF6B6B"
  },
  ... (6 more documents)
]
```

---

### Example 2: Get Archived Documents
**Request:**
```
GET /api/documents/archived
Content-Type: application/json
```

**Expected Response (partial):**
```json
[
  {
    "docId": "DOC_000006",
    "filename": "[check metadata]",
    "person": "[person]",
    "isArchived": true,
    "archivedDate": "2026-04-23T00:14:47.341Z"
  },
  ... (5 more archived documents)
  {
    "docId": "DOC_000014",
    "filename": "Kiro Futoshi_Colors.pdf",
    "person": "Kiro Futoshi",
    "subject": "Multiple Comments Test",
    "label": "Color Codes 🍎🍏🍊",
    "isArchived": true,
    "archivedDate": "2026-04-23T01:19:29.894Z"
  }
]
```

---

### Example 3: Get Single Document (Active)
**Request:**
```
GET /api/documents/DOC_000001
Content-Type: application/json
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
  "edits": [
    {
      "timestamp": "2026-04-12T13:19:42.820Z",
      "changes": [
        {
          "field": "remarks",
          "oldValue": "Test document for system validation",
          "newValue": ""
        },
        {
          "field": "label",
          "oldValue": "Pending",
          "newValue": "Approved"
        },
        {
          "field": "color",
          "oldValue": "#FF6B6B",
          "newValue": "#51CF66"
        }
      ]
    }
  ]
}
```

---

### Example 4: Get Single Document (Archived)
**Request:**
```
GET /api/documents/DOC_000014
Content-Type: application/json
```

**Expected Response:**
```json
{
  "docId": "DOC_000014",
  "filename": "Kiro Futoshi_Colors.pdf",
  "uploadedDate": "2026-04-23T01:17:38.777Z",
  "person": "Kiro Futoshi",
  "subject": "Multiple Comments Test",
  "remarks": "",
  "label": "Color Codes 🍎🍏🍊",
  "color": "#748FFC",
  "fileType": "pdf",
  "isArchived": true,
  "archivedDate": "2026-04-23T01:19:29.894Z",
  "edits": [
    {
      "timestamp": "2026-04-23T01:18:24.792Z",
      "changes": [
        {
          "field": "remarks",
          "oldValue": "Multiple Comments Test",
          "newValue": ""
        },
        {
          "field": "label",
          "oldValue": "Pending",
          "newValue": "Color Codes 🍎🍏🍊"
        },
        {
          "field": "color",
          "oldValue": "#FF6B6B",
          "newValue": "#748FFC"
        }
      ]
    }
  ]
}
```

---

### Example 5: Archive Document Request
**Request:**
```
POST /api/documents/DOC_000001/archive
Content-Type: application/json
```

**Expected Response:**
```json
{
  "success": true,
  "docId": "DOC_000001",
  "message": "Document archived successfully",
  "archivedDate": "2026-04-23T10:30:45.123Z"
}
```

**Backend Action:**
- Update `backend/storage/metadata/DOC_000001.json`
- Add/Update fields: `"isArchived": true, "archivedDate": "2026-04-23T10:30:45.123Z"`

---

### Example 6: Unarchive Document Request
**Request:**
```
POST /api/documents/DOC_000014/unarchive
Content-Type: application/json
```

**Expected Response:**
```json
{
  "success": true,
  "docId": "DOC_000014",
  "message": "Document unarchived successfully"
}
```

**Backend Action:**
- Update `backend/storage/metadata/DOC_000014.json`
- Remove or Set: `"isArchived": false` (and optionally remove archivedDate)

---

## Verification Commands (PowerShell)

### Count Documents by Status
```powershell
# Count all metadata files
$total = (Get-ChildItem "backend/storage/metadata/*.json" | Measure-Object).Count
Write-Host "Total documents: $total"

# Count archived documents
$archived = (Select-String -Path "backend/storage/metadata/*.json" -Pattern '"isArchived"\s*:\s*true' | Group-Object Path).Count
Write-Host "Archived documents: $archived"

# Count active documents
$active = $total - $archived
Write-Host "Active documents: $active"
```

### Display Archived Document Info
```powershell
Get-ChildItem "backend/storage/metadata/*.json" | 
  Where-Object { Select-String -Pattern '"isArchived"\s*:\s*true' -Path $_.FullName } |
  ForEach-Object {
    $content = Get-Content $_.FullName | ConvertFrom-Json
    Write-Host "ID: $($content.docId) - Archived: $($content.archivedDate)"
  }
```

### Display Active Document Info
```powershell
Get-ChildItem "backend/storage/metadata/*.json" | 
  Where-Object { -not (Select-String -Pattern '"isArchived"\s*:\s*true' -Path $_.FullName) } |
  ForEach-Object {
    $content = Get-Content $_.FullName | ConvertFrom-Json
    Write-Host "ID: $($content.docId) - Person: $($content.person) - Label: $($content.label)"
  }
```

---

