const express = require('express');
const multer = require('multer');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();

// CORS configuration
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cache control middleware for GET requests
app.use((req, res, next) => {
  if (req.method === 'GET') {
    res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=60, must-revalidate');
    res.set('Vary', 'Accept-Encoding');
  }
  next();
});

// Storage configuration
const STORAGE_PATH = path.join(__dirname, 'storage');
const DOCUMENTS_PATH = path.join(STORAGE_PATH, 'documents');
const METADATA_PATH = path.join(STORAGE_PATH, 'metadata');
const INDEX_PATH = path.join(STORAGE_PATH, 'index.json');

const ALLOWED_TYPES = ['docx', 'pdf', 'xlsx'];
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

// Initialize directories and index
function initStorage() {
  if (!fs.existsSync(DOCUMENTS_PATH)) {
    fs.mkdirSync(DOCUMENTS_PATH, { recursive: true });
  }
  if (!fs.existsSync(METADATA_PATH)) {
    fs.mkdirSync(METADATA_PATH, { recursive: true });
  }
  if (!fs.existsSync(INDEX_PATH)) {
    const defaultIndex = {
      totalDocs: 0,
      lastUpdated: new Date().toISOString(),
      documents: []
    };
    fs.writeFileSync(INDEX_PATH, JSON.stringify(defaultIndex, null, 2));
  }
}

// Generate unique document ID
function generateDocId() {
  const indexData = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
  const num = indexData.totalDocs + 1;
  return 'DOC_' + String(num).padStart(6, '0');
}

// Update index file
function updateIndex(metadata) {
  const indexData = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
  
  indexData.documents.push({
    docId: metadata.docId,
    filename: metadata.filename,
    uploadedDate: metadata.uploadedDate,
    person: metadata.person,
    subject: metadata.subject,
    date: metadata.uploadedDate.substring(0, 10),
    label: metadata.label,
    color: metadata.color
  });
  
  indexData.totalDocs = indexData.documents.length;
  indexData.lastUpdated = new Date().toISOString();
  
  fs.writeFileSync(INDEX_PATH, JSON.stringify(indexData, null, 2));
}

// Multer file upload setup
const upload = multer({
  dest: DOCUMENTS_PATH,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().substring(1);
    if (!ALLOWED_TYPES.includes(ext)) {
      cb(new Error('Invalid file type'));
    } else {
      cb(null, true);
    }
  }
});

initStorage();

// Routes

// POST /api/documents/upload
app.post('/api/documents/upload', upload.single('document'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { person = '', subject = '', remarks = '', label = 'Pending', color = '#FF6B6B' } = req.body;
    const ext = path.extname(req.file.originalname).toLowerCase().substring(1);
    
    // Generate document ID
    const docId = generateDocId();
    
    // Create filename and move file
    const filename = `${person}_${path.basename(req.file.originalname)}`;
    const finalPath = path.join(DOCUMENTS_PATH, `${docId}_${filename}`);
    
    fs.renameSync(req.file.path, finalPath);
    
    // Create metadata
    const metadata = {
      docId,
      filename,
      uploadedDate: new Date().toISOString(),
      person,
      subject,
      remarks,
      label,
      color,
      fileType: ext,
      filePath: finalPath,
      edits: []
    };
    
    // Save metadata file
    const metadataPath = path.join(METADATA_PATH, `${docId}.json`);
    fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
    
    // Update index
    updateIndex(metadata);
    
    // Return success response
    res.status(201).json({
      success: true,
      docId,
      metadata
    });
    
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET /api/documents
app.get('/api/documents', (req, res) => {
  try {
    const { dateFrom, dateTo, person, subject } = req.query;
    const indexData = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
    let documents = [...indexData.documents];
    
    // Filter out archived documents
    documents = documents.filter(doc => {
      const metadataPath = path.join(METADATA_PATH, `${doc.docId}.json`);
      if (fs.existsSync(metadataPath)) {
        const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
        return !metadata.isArchived;
      }
      return true; // Include if metadata doesn't exist
    });
    
    // Filter by date range
    if (dateFrom) {
      const from = new Date(dateFrom).getTime();
      documents = documents.filter(doc => new Date(doc.date).getTime() >= from);
    }
    
    if (dateTo) {
      const to = new Date(dateTo).getTime();
      documents = documents.filter(doc => new Date(doc.date).getTime() <= to);
    }
    
    // Filter by person
    if (person) {
      documents = documents.filter(doc => 
        doc.person.toLowerCase().includes(person.toLowerCase())
      );
    }
    
    // Filter by subject
    if (subject) {
      documents = documents.filter(doc => 
        doc.subject.toLowerCase().includes(subject.toLowerCase())
      );
    }
    
    // Sort by date (newest first)
    documents.sort((a, b) => new Date(b.uploadedDate) - new Date(a.uploadedDate));
    
    res.json(documents);
    
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET /api/documents/archived - Get all archived documents
app.get('/api/documents/archived', (req, res) => {
  try {
    const indexData = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
    const archivedDocs = [];
    
    // Check each document's metadata for archived status
    indexData.documents.forEach(doc => {
      const metadataPath = path.join(METADATA_PATH, `${doc.docId}.json`);
      if (fs.existsSync(metadataPath)) {
        try {
          const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
          if (metadata.isArchived) {
            // Return only essential fields to avoid large payloads
            archivedDocs.push({
              docId: doc.docId,
              filename: doc.filename,
              uploadedDate: doc.uploadedDate,
              person: doc.person,
              subject: doc.subject,
              date: doc.date,
              label: doc.label,
              color: doc.color
            });
          }
        } catch (parseError) {
          // Skip invalid metadata files
          console.error(`Error parsing metadata for ${doc.docId}:`, parseError.message);
        }
      }
    });
    
    // Sort by date (newest first)
    archivedDocs.sort((a, b) => new Date(b.uploadedDate) - new Date(a.uploadedDate));
    
    res.json(archivedDocs);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET /api/documents/:docId
app.get('/api/documents/:docId', (req, res) => {
  try {
    const { docId } = req.params;
    const metadataPath = path.join(METADATA_PATH, `${docId}.json`);
    
    if (!fs.existsSync(metadataPath)) {
      return res.status(404).json({ error: 'Document not found' });
    }
    
    const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
    res.json(metadata);
    
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET /api/documents/:docId/history
app.get('/api/documents/:docId/history', (req, res) => {
  try {
    const { docId } = req.params;
    const metadataPath = path.join(METADATA_PATH, `${docId}.json`);
    
    if (!fs.existsSync(metadataPath)) {
      return res.status(404).json({ error: 'Document not found' });
    }
    
    const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
    res.json(metadata.edits || []);
    
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET /api/documents/:docId/file - Serve the actual document file
app.get('/api/documents/:docId/file', (req, res) => {
  try {
    const { docId } = req.params;
    const metadataPath = path.join(METADATA_PATH, `${docId}.json`);
    
    if (!fs.existsSync(metadataPath)) {
      return res.status(404).json({ error: 'Document not found' });
    }
    
    const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
    const filePath = metadata.filePath;
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }
    
    // Set appropriate content type
    const ext = metadata.fileType.toLowerCase();
    const contentTypes = {
      pdf: 'application/pdf',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      txt: 'text/plain',
      csv: 'text/csv',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp'
    };
    
    res.setHeader('Content-Type', contentTypes[ext] || 'application/octet-stream');
    res.setHeader('Content-Disposition', `inline; filename="${metadata.filename}"`);
    
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
    
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST /api/documents/:docId/archive - Archive a document
app.post('/api/documents/:docId/archive', (req, res) => {
  try {
    const { docId } = req.params;
    const metadataPath = path.join(METADATA_PATH, `${docId}.json`);
    
    if (!fs.existsSync(metadataPath)) {
      return res.status(404).json({ error: 'Document not found' });
    }
    
    const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
    metadata.isArchived = true;
    metadata.archivedDate = new Date().toISOString();
    
    fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
    
    res.json({
      success: true,
      message: 'Document archived successfully',
      docId
    });
    
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST /api/documents/:docId/unarchive - Unarchive a document
app.post('/api/documents/:docId/unarchive', (req, res) => {
  try {
    const { docId } = req.params;
    const metadataPath = path.join(METADATA_PATH, `${docId}.json`);
    
    if (!fs.existsSync(metadataPath)) {
      return res.status(404).json({ error: 'Document not found' });
    }
    
    const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
    metadata.isArchived = false;
    delete metadata.archivedDate;
    
    fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
    
    res.json({
      success: true,
      message: 'Document unarchived successfully',
      docId
    });
    
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/documents/:docId
app.put('/api/documents/:docId', (req, res) => {
  try {
    const { docId } = req.params;
    const { person, subject, remarks, label, color } = req.body;
    const metadataPath = path.join(METADATA_PATH, `${docId}.json`);
    
    if (!fs.existsSync(metadataPath)) {
      return res.status(404).json({ error: 'Document not found' });
    }
    
    const oldMetadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
    
    // Create edit record
    const edit = {
      timestamp: new Date().toISOString(),
      changes: []
    };
    
    if (oldMetadata.person !== person) {
      edit.changes.push({ field: 'person', oldValue: oldMetadata.person, newValue: person });
    }
    if (oldMetadata.subject !== subject) {
      edit.changes.push({ field: 'subject', oldValue: oldMetadata.subject, newValue: subject });
    }
    if (oldMetadata.remarks !== remarks) {
      edit.changes.push({ field: 'remarks', oldValue: oldMetadata.remarks, newValue: remarks });
    }
    if (oldMetadata.label !== label) {
      edit.changes.push({ field: 'label', oldValue: oldMetadata.label, newValue: label });
    }
    if (oldMetadata.color !== color) {
      edit.changes.push({ field: 'color', oldValue: oldMetadata.color, newValue: color });
    }
    
    // Update metadata
    oldMetadata.person = person;
    oldMetadata.subject = subject;
    oldMetadata.remarks = remarks;
    oldMetadata.label = label;
    oldMetadata.color = color;
    
    if (edit.changes.length > 0) {
      oldMetadata.edits.push(edit);
    }
    
    fs.writeFileSync(metadataPath, JSON.stringify(oldMetadata, null, 2));
    
    // Update index
    const indexData = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
    const docIndex = indexData.documents.findIndex(d => d.docId === docId);
    if (docIndex !== -1) {
      indexData.documents[docIndex] = {
        docId: oldMetadata.docId,
        filename: oldMetadata.filename,
        uploadedDate: oldMetadata.uploadedDate,
        person: oldMetadata.person,
        subject: oldMetadata.subject,
        date: oldMetadata.uploadedDate.substring(0, 10),
        label: oldMetadata.label,
        color: oldMetadata.color
      };
      indexData.lastUpdated = new Date().toISOString();
      fs.writeFileSync(INDEX_PATH, JSON.stringify(indexData, null, 2));
    }
    
    res.json({
      success: true,
      message: 'Document updated',
      updatedDoc: oldMetadata
    });
    
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Start server
const PORT = 8000;
app.listen(PORT, () => {
  console.log(`\n✅ Backend server running on http://localhost:${PORT}\n`);
  console.log(`📁 Storage path: ${STORAGE_PATH}`);
  console.log(`\n✨ Frontend running on http://localhost:5174`);
});
