import { useState } from 'react';
import { useDocuments } from '../../hooks/useDocuments';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import DocumentGrid from './DocumentGrid';
import SkeletonLoader from './SkeletonLoader';
import DocumentView from '../DocumentView/DocumentView';
import Filters from '../Filters/Filters';
import Button from '../shared/Button';
import { UploadIcon, GridIcon, ListIcon, FilterIcon } from '../icons/Icons';
import './Dashboard.css';

export default function Dashboard({ onUploadClick }) {
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    person: '',
    subject: '',
  });
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [viewMode, setViewMode] = useLocalStorage('viewMode', 'grid');
  const [sidebarOpen, setSidebarOpen] = useLocalStorage('sidebarOpen', true);

  const { documents, loading, error, refetch } = useDocuments(filters);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleDocumentUpdate = (updatedDoc) => {
    // Refresh documents after edit
    refetch();
  };

  return (
    <div className="dashboard">
      <div className="dashboard-layout">
        <aside className={`filters-panel ${sidebarOpen ? 'open' : 'closed'}`}>
          <Filters onFilterChange={handleFilterChange} />
        </aside>

        <main className="dashboard-content">
          <div className="content-header">
            <button 
              className="sidebar-toggle-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              title={sidebarOpen ? 'Close filters' : 'Open filters'}
              aria-label="Toggle sidebar"
            >
              <FilterIcon size={20} />
            </button>

            <Button 
              variant="primary"
              onClick={onUploadClick}
              className="upload-btn"
            >
              <UploadIcon size={18} />
              Upload
            </Button>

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

          {error && (
            <div className="error-banner">
              <p>{error}</p>
              <button onClick={refetch}>Retry</button>
            </div>
          )}

          {loading ? (
            <SkeletonLoader count={6} />
          ) : (
            <DocumentGrid
              documents={documents}
              viewMode={viewMode}
              onSelectDoc={setSelectedDoc}
              onDocumentUpdate={handleDocumentUpdate}
            />
          )}
        </main>
      </div>

      {selectedDoc && (
        <DocumentView
          document={selectedDoc}
          onClose={() => setSelectedDoc(null)}
          onArchiveChange={() => {
            setSelectedDoc(null);
            refetch();
          }}
        />
      )}
    </div>
  );
}
