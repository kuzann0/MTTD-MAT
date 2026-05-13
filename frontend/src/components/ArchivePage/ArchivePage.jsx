import { useState } from 'react';
import { useDocuments } from '../../hooks/useDocuments';
import DocumentGrid from '../Dashboard/DocumentGrid';
import DocumentView from '../DocumentView/DocumentView';
import { GridIcon, ListIcon } from '../icons/Icons';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import './ArchivePage.css';

export default function ArchivePage({ onBackClick }) {
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [viewMode, setViewMode] = useLocalStorage('archiveViewMode', 'grid');
  const { documents, loading, error, refetch } = useDocuments({}, true);

  const handleArchiveChange = (docId, isArchived) => {
    // Refresh the archive list and close the modal
    if (!isArchived) {
      setSelectedDoc(null);
    }
    refetch();
  };

  return (
    <div className="archive-page">
      <main className="archive-content">
        <div className="archive-header">
          <div className="archive-title-section">
            <button className="back-btn" onClick={onBackClick} title="Back to Dashboard">
              ← Dashboard
            </button>
            <h1>Archive</h1>
          </div>

          <div className="archive-stats-controls">
            <span className="doc-count">{documents.length} archived</span>
            <div className="view-controls">
              <button 
                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                title="Grid View"
              >
                <GridIcon size={20} />
              </button>
              <button 
                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                title="List View"
              >
                <ListIcon size={20} />
              </button>
            </div>
          </div>
        </div>

      {error && (
        <div className="error-banner">
          <p>{error}</p>
          <button onClick={refetch}>Retry</button>
        </div>
      )}

        {loading ? (
          <div className="loading-state">
            <p>Loading archived documents...</p>
          </div>
        ) : documents.length === 0 ? (
          <div className="empty-state">
            <p>📦 No archived documents yet</p>
            <small>Archive documents from the dashboard to see them here</small>
          </div>
        ) : (
          <DocumentGrid
            documents={documents}
            viewMode={viewMode}
            onSelectDoc={setSelectedDoc}
            onDocumentUpdate={refetch}
          />
        )}
      </main>

      {selectedDoc && (
        <DocumentView 
          document={selectedDoc}
          onClose={() => setSelectedDoc(null)}
          onArchiveChange={handleArchiveChange}
        />
      )}
    </div>
  );
}
