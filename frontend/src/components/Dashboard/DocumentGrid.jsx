import DocumentCard from './DocumentCard';
import './DocumentGrid.css';

export default function DocumentGrid({ documents, viewMode = 'grid', onSelectDoc, onDocumentUpdate }) {
  if (documents.length === 0) {
    return (
      <div className="empty-state">
        <p>📭 No documents found</p>
        <p className="empty-state-hint">Upload a document or adjust your filters</p>
      </div>
    );
  }

  return (
    <div className={`document-grid ${viewMode}`}>
      {documents.map((doc) => (
        <DocumentCard
          key={doc.docId}
          doc={doc}
          onSelect={onSelectDoc}
          onDocumentUpdate={onDocumentUpdate}
        />
      ))}
    </div>
  );
}
