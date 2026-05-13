# Archive Feature Testing - Quick Start Guide

## 📋 Pre-Test Checklist

Before running any tests, verify the following:

### System Requirements
- [ ] Windows 10/11 or equivalent
- [ ] Node.js installed (for frontend)
- [ ] PHP 7.4+ installed (for backend)
- [ ] PowerShell or Command Prompt available
- [ ] Browser (Chrome, Firefox, Edge) available
- [ ] cURL installed (for API testing)

### Project Setup
- [ ] Frontend installed: `cd frontend && npm install`
- [ ] Backend files present: `backend/` folder exists
- [ ] Storage initialized: `backend/storage/metadata/` has 14 JSON files
- [ ] Config ready: `backend/src/config/Config.php` initialized

### Verify Test Data Exists
```powershell
# Run in workspace root
Get-ChildItem "backend/storage/metadata/*.json" | Measure-Object
# Should show: Count: 14
```

---

## 🚀 Quick Start - Run Tests Now

### Step 1: Start Backend Server (Terminal 1)
```powershell
cd backend
php -S localhost:8000
```
**Expected Output:**
```
[Sat Apr 23 10:00:00 2026] PHP 8.0.0 Development Server started at http://localhost:8000
```

### Step 2: Start Frontend Server (Terminal 2)
```powershell
cd frontend
npm run dev
```
**Expected Output:**
```
VITE v4.0.0  ready in XXX ms

➜  Local:   http://localhost:5173/
```
(Or whichever port Vite uses)

### Step 3: Open Browser and Test

#### Test Sequence A: UI Testing (5 minutes)
```
1. Open http://localhost:3000 (or 5173)
2. Dashboard loads - count documents (should be 8)
3. Click on DOC_000001 (John Smith)
4. Verify archive button visible
5. Navigate to Archive page
6. Count documents (should be 6)
7. Click on DOC_000014 (Kiro Futoshi)
8. Verify unarchive button visible
```

**Expected Result:** All UI elements visible, no errors in console

---

#### Test Sequence B: API Testing (5 minutes)
```powershell
# Terminal 3 - Run each command separately

# Get active documents
curl http://localhost:8000/api/documents

# Get archived documents  
curl http://localhost:8000/api/documents/archived

# Get single document
curl http://localhost:8000/api/documents/DOC_000001

# Get single archived document
curl http://localhost:8000/api/documents/DOC_000014
```

**Expected Result:** All responses return valid JSON with correct documents

---

#### Test Sequence C: Archive Operation (3 minutes)
```powershell
# Archive a document
curl -X POST http://localhost:8000/api/documents/DOC_000001/archive

# Unarchive a document
curl -X POST http://localhost:8000/api/documents/DOC_000014/unarchive
```

**Expected:** May get 404 if endpoint not implemented (check implementation status)

---

## 📊 Quick Test Summary

### Test Matrix
| # | Test | Duration | Difficulty | Status |
|---|------|----------|-----------|--------|
| 1 | Dashboard loads | 1 min | Easy | ✓ |
| 2 | View active documents | 1 min | Easy | ✓ |
| 3 | Open document details | 2 min | Easy | ⏳ |
| 4 | Archive page loads | 1 min | Easy | ⏳ |
| 5 | View archived documents | 2 min | Easy | ⏳ |
| 6 | API: Get all documents | 1 min | Easy | ⏳ |
| 7 | API: Get archived | 1 min | Easy | ⏳ |
| 8 | Archive operation | 2 min | Medium | ❌ |
| 9 | Unarchive operation | 2 min | Medium | ❌ |
| 10 | Metadata verification | 2 min | Medium | ⏳ |

**Legend:** ✓ Working | ⏳ Pending Implementation | ❌ Not Implemented

---

## 🔍 What to Check

### Visual Checks (Frontend)
```
Dashboard Page:
☐ Header shows "Dashboard"
☐ 8 document cards visible
☐ Each card shows: filename, person, subject, label, color
☐ No archived documents visible

Archive Page:
☐ Header shows "Archive"
☐ Shows "6 archived" count
☐ View toggle buttons visible (Grid/List)
☐ 6 archived documents displayed

Document Detail:
☐ Modal opens on card click
☐ Shows tabs: Preview, Details, History
☐ Archive/Unarchive button visible (depending on status)
☐ Metadata displayed correctly
☐ Edit history shows changes
```

### API Response Checks
```
GET /api/documents response:
☐ Status 200
☐ Returns array of documents
☐ Count = 8
☐ No isArchived field (for active docs)

GET /api/documents/archived response:
☐ Status 200 (or 404 if endpoint missing)
☐ Returns array of archived documents
☐ Count = 6
☐ All have isArchived: true
☐ All have archivedDate field

POST /documents/archive response:
☐ Status 200 or 201 (or 404 if endpoint missing)
☐ Response has success: true
☐ Metadata file updated
☐ archivedDate set correctly
```

### Data Checks (Metadata)
```
Active Document (DOC_000001):
☐ File exists: backend/storage/metadata/DOC_000001.json
☐ No "isArchived" field
☐ No "archivedDate" field
☐ Contains: docId, filename, person, subject, uploadedDate

Archived Document (DOC_000014):
☐ File exists: backend/storage/metadata/DOC_000014.json
☐ Has "isArchived": true
☐ Has "archivedDate": "2026-04-23T01:19:29.894Z"
☐ Contains: docId, filename, person, subject, uploadedDate
```

---

## 📝 Test Report Format

### Run #1 Date: _______________

#### Dashboard Tests
```
Test: Dashboard loads
Expected: 8 active documents visible
Result: ☐ PASS ☐ FAIL ☐ SKIP
Notes: _______________

Test: Archive page loads
Expected: 6 archived documents visible
Result: ☐ PASS ☐ FAIL ☐ SKIP
Notes: _______________

Test: Document detail view
Expected: Modal opens with full details
Result: ☐ PASS ☐ FAIL ☐ SKIP
Notes: _______________
```

#### API Tests
```
Test: GET /api/documents
Expected: 200 response with 8 documents
Result: ☐ PASS ☐ FAIL ☐ SKIP
Notes: _______________

Test: GET /api/documents/archived
Expected: 200 response with 6 documents
Result: ☐ PASS ☐ FAIL ☐ SKIP
Notes: _______________

Test: POST /documents/{id}/archive
Expected: 200 response, document archived
Result: ☐ PASS ☐ FAIL ☐ SKIP
Notes: _______________
```

#### Data Tests
```
Test: Metadata file structure
Expected: Active has no isArchived, archived has isArchived: true
Result: ☐ PASS ☐ FAIL ☐ SKIP
Notes: _______________

Test: Document count consistency
Expected: 8 active + 6 archived = 14 total
Result: ☐ PASS ☐ FAIL ☐ SKIP
Notes: _______________
```

#### Overall
```
Total Tests Passed: __/10
Total Tests Failed: __/10
Ready for Production: ☐ YES ☐ NO

Issues Found:
1. _______________
2. _______________
3. _______________
```

---

## 🐛 Troubleshooting

### Frontend won't load
```
✓ Check: Port 3000 (or 5173) is accessible
✓ Check: No other app using the port
✓ Check: npm packages installed (npm install)
✓ Solution: Kill process, restart with: npm run dev
```

### Backend returns 404
```
✓ Check: PHP server running on port 8000
✓ Check: routes.php exists and is valid
✓ Check: URL path is correct
✓ Solution: Check VITE_API_URL environment variable
```

### Archive button not visible
```
✓ Check: DocumentView.jsx has archive button code
✓ Check: Browser console for JavaScript errors
✓ Check: CSS not hiding button (display: none)
✓ Solution: Hard refresh browser (Ctrl+Shift+R)
```

### Metadata file not updating
```
✓ Check: File permissions on backend/storage/
✓ Check: PHP has write access to directory
✓ Check: JSON syntax valid after update
✓ Solution: Verify with: cat backend/storage/metadata/DOC_000001.json
```

### Count mismatch
```
✓ Check: All 14 files exist in metadata folder
✓ Check: No duplicate IDs
✓ Check: index.json totalDocs = 14
✓ Solution: List all: Get-ChildItem backend/storage/metadata/
```

---

## 📚 Test Documents Reference

| ID | Use For | Status | Notes |
|---|---|---|---|
| DOC_000001 | Archive test | Active | DOCX, Approved |
| DOC_000002 | PDF test | Active | PDF, Pending |
| DOC_000005 | Recent doc test | Active | DOCX with emoji |
| DOC_000014 | Unarchive test | Archived | PDF, emoji label |
| DOC_000006-012 | Archive state | Archived | Already archived |

---

## ⏱️ Estimated Time

| Activity | Time |
|----------|------|
| Setup servers | 5 min |
| Visual UI testing | 5 min |
| API testing | 5 min |
| Data verification | 3 min |
| Report generation | 3 min |
| **Total** | **~20 minutes** |

---

## ✅ Sign-Off

After completing all tests:

```
Tester Name: _______________
Test Date: _______________
Test Environment: Windows 11 / Node XX.XX / PHP XX.X
Result: ☐ ALL PASS ☐ SOME FAIL ☐ NEEDS WORK

Signature: _______________ Date: _______________
```

---

## 📞 Support

**Issue:** Test fails at step X  
**Solution:** Check [ARCHIVE_TEST_EXECUTION_GUIDE.md](ARCHIVE_TEST_EXECUTION_GUIDE.md) for detailed instructions

**Need Details:**  
- Full API responses: See [ARCHIVE_TEST_DATA_REFERENCE.md](ARCHIVE_TEST_DATA_REFERENCE.md)
- Test matrix: See [ARCHIVE_FEATURE_TEST_PLAN.md](ARCHIVE_FEATURE_TEST_PLAN.md)
- Document data: Check individual JSON files in backend/storage/metadata/

