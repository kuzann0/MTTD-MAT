import { useState, useEffect } from 'react';
import { documentAPI } from '../../services/api';
import Modal from '../shared/Modal';
import './DocumentView.css';

function PreviewContent({ document }) {
  const fileType = document.fileType?.toLowerCase() || '';
  // Construct file URL from API endpoint
  const fileUrl = `http://localhost:8000/api/documents/${document.docId}/file`;

  if (!fileType) {
    return (
      <div className="preview-placeholder">
        <p>No file type information available</p>
      </div>
    );
  }

  // Image files
  if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(fileType)) {
    return (
      <div className="preview-image">
        <img src={fileUrl} alt={document.filename} onError={(e) => {
          e.target.style.display = 'none';
          e.target.parentElement.innerHTML = '<div style="padding: 3rem; text-align: center; color: var(--text-secondary);">Image could not be loaded</div>';
        }} />
      </div>
    );
  }

  // PDF files
  if (fileType === 'pdf') {
    return (
      <div className="preview-pdf">
        <embed 
          src={fileUrl} 
          type="application/pdf" 
          width="100%" 
          height="600px"
          onError={() => {
            console.log('PDF could not be loaded from:', fileUrl);
          }}
        />
      </div>
    );
  }

  // Text files
  if (['txt', 'md', 'csv'].includes(fileType)) {
    return (
      <div className="preview-text">
        <iframe 
          src={fileUrl} 
          style={{ width: '100%', height: '600px', border: 'none' }}
          title="Document Preview"
        />
      </div>
    );
  }

  // Word/Office documents - use Office Online Viewer
  if (['docx', 'doc', 'xlsx', 'xls', 'pptx', 'ppt'].includes(fileType)) {
    const encodedUrl = encodeURIComponent(fileUrl);
    const officeViewerUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodedUrl}`;
    return (
      <div className="preview-office">
        <iframe 
          src={officeViewerUrl}
          style={{ width: '100%', height: '600px', border: 'none' }}
          title="Document Preview"
        />
      </div>
    );
  }

  // Fallback for unsupported formats
  return (
    <div className="preview-placeholder">
      <p>Preview not available for {fileType.toUpperCase()} files</p>
      <p className="preview-hint">File: {document.filename}</p>
      <a 
        href={fileUrl} 
        download={document.filename}
        style={{ 
          marginTop: '1rem',
          color: 'var(--primary-color)',
          textDecoration: 'none'
        }}
      >
        Download instead
      </a>
    </div>
  );
}

export default function DocumentView({ document, onClose, onArchiveChange }) {
  const [activeTab, setActiveTab] = useState('preview');
  const [metadata, setMetadata] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [archiving, setArchiving] = useState(false);

  useEffect(() => {
    loadDocumentDetails();
  }, [document.docId]);

  const loadDocumentDetails = async () => {
    try {
      setLoading(true);
      const [metaRes, historyRes] = await Promise.all([
        documentAPI.getOne(document.docId),
        documentAPI.getHistory(document.docId),
      ]);
      setMetadata(metaRes.data);
      setHistory(historyRes.data || []);
    } catch (err) {
      console.error('Error loading document details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleArchive = async () => {
    if (!window.confirm('Are you sure you want to archive this document?')) return;
    
    try {
      setArchiving(true);
      await documentAPI.archive(document.docId);
      if (onArchiveChange) {
        onArchiveChange(document.docId, true);
      }
      onClose();
    } catch (err) {
      console.error('Error archiving document:', err);
      alert('Failed to archive document');
    } finally {
      setArchiving(false);
    }
  };

  const handleUnarchive = async () => {
    try {
      setArchiving(true);
      await documentAPI.unarchive(document.docId);
      if (onArchiveChange) {
        onArchiveChange(document.docId, false);
      }
      loadDocumentDetails();
    } catch (err) {
      console.error('Error unarchiving document:', err);
      alert('Failed to unarchive document');
    } finally {
      setArchiving(false);
    }
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleString();
    } catch {
      return dateString;
    }
  };

  const doc = metadata || document;

  return (
    <Modal isOpen={true} onClose={onClose} size="large">
      <div className="document-view">
        <div className="view-header">
          <div className="view-header-title">
            <h2>{doc.filename}</h2>
            {doc.isArchived && <span className="archived-badge">Archived</span>}
          </div>
          <div className="view-header-actions">
            <span 
              className="view-label-badge" 
              style={{ backgroundColor: doc.color || '#FF6B6B' }}
            >
              {doc.label}
            </span>
            <button 
              className={`archive-btn ${doc.isArchived ? 'unarchive' : ''}`}
              onClick={doc.isArchived ? handleUnarchive : handleArchive}
              disabled={archiving}
              title={doc.isArchived ? 'Unarchive document' : 'Archive document'}
            >
              {archiving ? 'Processing...' : (doc.isArchived ? '↻ Unarchive' : '📦 Archive')}
            </button>
          </div>
        </div>

        <div className="view-tabs">
          <button
            className={`tab-btn ${activeTab === 'preview' ? 'active' : ''}`}
            onClick={() => setActiveTab('preview')}
          >
            Preview
          </button>
          <button
            className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
            onClick={() => setActiveTab('details')}
          >
            Details
          </button>
          <button
            className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            History ({history.length})
          </button>
        </div>

        {loading ? (
          <div className="tab-content loading">
            <p>Loading document...</p>
          </div>
        ) : (
          <>
            {activeTab === 'preview' && (
              <div className="tab-content preview-tab">
                <PreviewContent document={doc} />
              </div>
            )}

            {activeTab === 'details' && (
              <div className="tab-content details-tab">
                <div className="details-grid">
                  <div className="detail-item">
                    <strong>Person</strong>
                    <span>{doc.person || '—'}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Subject</strong>
                    <span>{doc.subject || '—'}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Uploaded</strong>
                    <span>{formatDate(doc.uploadedDate)}</span>
                  </div>
                  <div className="detail-item">
                    <strong>File Type</strong>
                    <span>{doc.fileType?.toUpperCase() || '—'}</span>
                  </div>
                </div>

                {doc.remarks && (
                  <div className="remarks-section">
                    <h3>Remarks</h3>
                    <p>{doc.remarks}</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'history' && (
              <div className="tab-content history-tab">
                {history.length > 0 ? (
                  <ul className="history-list">
                    {history.map((edit, idx) => (
                      <li key={idx} className="history-item">
                        <div className="edit-summary">
                          <strong>{edit.field}</strong>
                          <span className="edit-values">
                            "{edit.oldValue}" → "{edit.newValue}"
                          </span>
                        </div>
                        <div className="edit-meta">
                          <span className="edit-time">
                            {formatDate(edit.timestamp)}
                          </span>
                          {edit.editedBy && (
                            <span className="edit-by">by {edit.editedBy}</span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="no-history">No edits yet</p>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
