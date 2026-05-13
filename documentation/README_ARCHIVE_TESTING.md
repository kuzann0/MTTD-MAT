# Archive Feature Testing - Complete Overview

## 📚 Documentation Created

This archive testing suite includes **4 comprehensive guides**:

### 1. **ARCHIVE_QUICK_TEST_GUIDE.md** ⚡
**Best for:** Getting started immediately  
**Contains:**
- Pre-test checklist
- Step-by-step setup (3 easy steps)
- Visual checks list
- Quick test matrix (10 tests)
- Troubleshooting guide
- Estimated time: ~20 minutes
- **Start here if:** You want to test right now

---

### 2. **ARCHIVE_FEATURE_TEST_PLAN.md** 📋
**Best for:** Understanding what to test  
**Contains:**
- System status summary (6 archived, 8 active)
- Implementation status checklist
- 9 detailed test cases with steps
- API testing commands
- Known issues and limitations
- Success criteria
- **Start here if:** You want a complete test plan

---

### 3. **ARCHIVE_TEST_EXECUTION_GUIDE.md** 🔬
**Best for:** Detailed step-by-step testing  
**Contains:**
- 5 complete test scenarios:
  - Scenario 1: Frontend UI Testing (6 detailed steps)
  - Scenario 2: API Testing with cURL (5 detailed steps)
  - Scenario 3: Metadata File Verification (3 steps)
  - Scenario 4: Data Consistency Checks (3 steps)
  - Scenario 5: Edge Cases (4 tests)
- Expected responses with JSON examples
- Test result template
- Debugging common issues
- Implementation checklist
- **Start here if:** You want detailed step-by-step instructions

---

### 4. **ARCHIVE_TEST_DATA_REFERENCE.md** 📊
**Best for:** Understanding your test data  
**Contains:**
- Complete document inventory:
  - 6 archived documents with dates
  - 8 active documents with details
  - System summary and statistics
- Detailed profiles of 4 primary test documents:
  - DOC_000001 (John Smith - DOCX)
  - DOC_000005 (Yush - DOCX with emoji)
  - DOC_000002 (Kuzano - PDF)
  - DOC_000014 (Kiro Futoshi - PDF, archived)
- 5 example test scenarios
- API request/response examples
- PowerShell verification commands
- **Start here if:** You want to understand what documents you can test with

---

## 🎯 Quick Navigation

### "I want to start testing NOW"
→ Go to **ARCHIVE_QUICK_TEST_GUIDE.md** (20 minutes)

### "I want to understand the requirements"
→ Go to **ARCHIVE_FEATURE_TEST_PLAN.md** (plan review)

### "I need step-by-step instructions"
→ Go to **ARCHIVE_TEST_EXECUTION_GUIDE.md** (detailed procedures)

### "I need to know what documents I can use"
→ Go to **ARCHIVE_TEST_DATA_REFERENCE.md** (data details)

---

## 📊 System Snapshot

```
Total Documents in System: 14

Active Documents:  8 (57%)
├─ DOC_000001: John Smith_test.docx ← Good for archive test
├─ DOC_000002: Kuzano_Marina Outline.pdf
├─ DOC_000003: [Check metadata]
├─ DOC_000004: [Check metadata]
├─ DOC_000005: Yush_FILE TEST 1.docx ← Good for archive test (emoji label)
├─ DOC_000008: [Check metadata]
├─ DOC_000009: [Check metadata]
└─ DOC_000013: [Check metadata]

Archived Documents: 6 (43%)
├─ DOC_000006: Archived 2026-04-23 00:14:47
├─ DOC_000007: Archived 2026-04-22 23:50:18
├─ DOC_000010: Archived 2026-04-23 00:13:59
├─ DOC_000011: Archived 2026-04-23 00:11:01
├─ DOC_000012: Archived 2026-04-23 00:17:16
└─ DOC_000014: Kiro Futoshi_Colors.pdf ← Good for unarchive test
```

---

## ✅ Testing Roadmap

### Phase 1: UI Verification (5 minutes)
Test that frontend components work correctly:
- [ ] Dashboard shows 8 documents
- [ ] Archive page shows 6 documents
- [ ] Document detail modal opens
- [ ] No JavaScript errors in console

**Reference:** ARCHIVE_QUICK_TEST_GUIDE.md → Visual Checks

---

### Phase 2: API Testing (5 minutes)
Test that backend endpoints return correct data:
- [ ] GET /api/documents returns 8 active
- [ ] GET /api/documents/archived returns 6 archived
- [ ] GET /api/documents/{id} returns full details
- [ ] Status codes are correct

**Reference:** ARCHIVE_TEST_EXECUTION_GUIDE.md → Scenario 2

---

### Phase 3: Archive Operations (5 minutes)
Test that archiving/unarchiving works:
- [ ] Can archive an active document
- [ ] Can unarchive an archived document
- [ ] Metadata files update correctly
- [ ] counts remain consistent (8+6=14)

**Reference:** ARCHIVE_FEATURE_TEST_PLAN.md → Test Cases 3-4

---

### Phase 4: Data Consistency (3 minutes)
Verify data integrity:
- [ ] No orphaned files
- [ ] All 14 documents accounted for
- [ ] Archive dates are valid
- [ ] Edit history preserved

**Reference:** ARCHIVE_TEST_EXECUTION_GUIDE.md → Scenario 4

---

## 📖 Test Case Mapping

### By Difficulty Level

**Easy (UI/Visual)**
- Dashboard displays correctly
- Archive page displays correctly
- Document modal opens
- Buttons are visible

**Medium (API/Functional)**
- Archive a document
- Unarchive a document
- Get archived list
- Get all documents

**Advanced (Data/Consistency)**
- Verify metadata structure
- Check edit history preservation
- Verify timestamp validity
- Check file permissions

---

### By Test Type

**Positive Tests** (Happy Path)
- Archive active document
- Unarchive archived document
- View both active and archived

**Negative Tests** (Error Handling)
- Archive already archived
- Unarchive already active
- Archive non-existent document
- Invalid document ID

**Regression Tests** (Preservation)
- Edit history survives archive
- Labels/colors preserved
- Metadata integrity
- File accessibility

---

## 🛠️ Implementation Status

### Frontend ✅ (Ready)
- [x] ArchivePage component exists
- [x] DocumentView component exists
- [x] useDocuments hook supports archive filtering
- [x] Archive button in UI
- [x] API calls defined in api.js

### Backend ⚠️ (Needs Review)
- [ ] routes.php has archive endpoints
- [ ] ArchiveHandler class exists
- [ ] POST /documents/{id}/archive implemented
- [ ] POST /documents/{id}/unarchive implemented
- [ ] GET /documents/archived endpoint
- [ ] DocumentFilter supports archive filtering
- [ ] Metadata files have isArchived field

### Test Data ✅ (Ready)
- [x] 14 documents in system
- [x] 6 documents already marked archived
- [x] 8 documents active for testing
- [x] Metadata files properly formatted
- [x] Storage directories configured

---

## 🚀 Getting Started (3 Steps)

### Step 1: Start Servers
```powershell
# Terminal 1: Backend
cd backend
php -S localhost:8000

# Terminal 2: Frontend
cd frontend
npm run dev
```

### Step 2: Run First Test
```
Browser: http://localhost:3000
Check: Dashboard shows 8 documents
Check: Archive page shows 6 documents
Result: ✓ UI is working
```

### Step 3: Follow Test Guide
- Pick a guide based on what you want to test
- Follow the steps in order
- Record results
- Check against expected outcomes

---

## 📝 Test Documentation Index

| Document | Purpose | Read Time | Best For |
|----------|---------|-----------|----------|
| ARCHIVE_QUICK_TEST_GUIDE.md | Fast setup | 5 min | Running tests NOW |
| ARCHIVE_FEATURE_TEST_PLAN.md | Requirements | 10 min | Planning phase |
| ARCHIVE_TEST_EXECUTION_GUIDE.md | Detailed steps | 20 min | Comprehensive testing |
| ARCHIVE_TEST_DATA_REFERENCE.md | Data details | 15 min | Understanding test data |

---

## 🎓 Learning Resources

### For Testing Concepts
- **Test Cases**: ARCHIVE_FEATURE_TEST_PLAN.md → Test Cases 1-9
- **Test Scenarios**: ARCHIVE_TEST_EXECUTION_GUIDE.md → Scenarios 1-5
- **Edge Cases**: ARCHIVE_TEST_EXECUTION_GUIDE.md → Scenario 5

### For API Testing
- **cURL Commands**: ARCHIVE_TEST_EXECUTION_GUIDE.md → Scenario 2
- **Response Examples**: ARCHIVE_TEST_DATA_REFERENCE.md → API Examples
- **Endpoints**: ARCHIVE_FEATURE_TEST_PLAN.md → Missing Routes

### For Data Testing
- **Metadata Structure**: ARCHIVE_TEST_EXECUTION_GUIDE.md → Scenario 3
- **Document Details**: ARCHIVE_TEST_DATA_REFERENCE.md → Detailed Profiles
- **Verification**: ARCHIVE_TEST_DATA_REFERENCE.md → PowerShell Commands

---

## ⚙️ Configuration Reference

### Frontend URLs
```
Dashboard:   http://localhost:3000
Archive:     http://localhost:3000/archive
API Base:    http://localhost:8000/api
```

### Backend Paths
```
Metadata:    backend/storage/metadata/
Documents:   backend/storage/documents/
Config:      backend/src/config/Config.php
Routes:      backend/routes.php
```

### Test Documents
```
Archive:     DOC_000006, 007, 010, 011, 012, 014
Active:      DOC_000001-005, 008-009, 013
Best Test:   DOC_000001 (archive) & DOC_000014 (unarchive)
```

---

## 🎯 Success Criteria

### Minimum (MVP)
- [ ] Frontend displays correct document counts
- [ ] Archive page shows archived documents
- [ ] Dashboard shows active documents
- [ ] No UI errors

### Standard
- [ ] All UI tests pass
- [ ] All API tests return correct data
- [ ] Archive/unarchive operations work
- [ ] Metadata files update correctly

### Complete
- [ ] All above criteria met
- [ ] Edge cases handled properly
- [ ] Data consistency verified
- [ ] Full test report completed

---

## 📞 Need Help?

### Problem: Tests not starting
**Solution:** Check ARCHIVE_QUICK_TEST_GUIDE.md → Troubleshooting

### Problem: Specific test failing
**Solution:** 
- Check relevant scenario in ARCHIVE_TEST_EXECUTION_GUIDE.md
- Compare your results with expected outcomes
- Verify test data in ARCHIVE_TEST_DATA_REFERENCE.md

### Problem: Backend endpoint missing
**Solution:** Check ARCHIVE_FEATURE_TEST_PLAN.md → Implementation Status

### Problem: Wrong document counts
**Solution:** Run verification commands in ARCHIVE_TEST_DATA_REFERENCE.md

---

## 🔄 Testing Cycle

```
1. Setup (5 min)
   ↓
2. UI Tests (5 min)
   ↓
3. API Tests (5 min)
   ↓
4. Archive Operations (5 min)
   ↓
5. Data Verification (3 min)
   ↓
6. Report & Results (2 min)
   ↓
Total: ~25 minutes for complete test cycle
```

---

## 📋 Checklist Before Testing

- [ ] All 4 documentation files exist
- [ ] Backend running on localhost:8000
- [ ] Frontend running on localhost:3000
- [ ] 14 documents in backend/storage/metadata/
- [ ] Browser can access both URLs
- [ ] Terminal/PowerShell available for API tests
- [ ] cURL installed (for API testing)
- [ ] Test data reference memorized (4 main documents)

---

## Summary

You have **4 comprehensive guides** ready to test the archive feature using the **14 existing documents** in your system (6 archived, 8 active). Start with the **ARCHIVE_QUICK_TEST_GUIDE.md** for immediate testing, or choose another guide based on your needs.

**Estimated total test time:** 20-25 minutes

Good luck with testing! 🎉

