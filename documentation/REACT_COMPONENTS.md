# React Component Implementation Guide

## Component Tree & File Structure

```
src/
├── components/
│   ├── Dashboard/
│   │   ├── Dashboard.jsx (main container)
│   │   ├── DocumentGrid.jsx (grid/table view)
│   │   └── DocumentCard.jsx (individual entry card)
│   ├── Filters/
│   │   ├── Filters.jsx (main filter container)
│   │   ├── DateRangeFilter.jsx
│   │   ├── PersonFilter.jsx
│   │   └── SubjectFilter.jsx
│   ├── DocumentView/
│   │   ├── DocumentView.jsx (modal/panel)
│   │   ├── DocumentPreview.jsx (iframe/canvas)
│   │   ├── MetadataPanel.jsx
│   │   └── RemarksPanel.jsx
│   ├── EditModule/
│   │   ├── EditModule.jsx (modal)
│   │   ├── MetadataForm.jsx (form fields)
│   │   ├── RemarksEditor.jsx
│   │   └── LabelColorPicker.jsx
│   ├── Header/
│   │   └── Header.jsx
│   └── shared/
│       ├── Modal.jsx
│       ├── Button.jsx
│       └── Input.jsx
├── hooks/
│   ├── useWebSocket.js (real-time connection)
│   ├── useDocuments.js (fetch & cache documents)
│   ├── useLocalStorage.js (persist filters)
│   └── useDocumentMetadata.js (single doc data)
├── context/
│   ├── WebSocketContext.jsx
│   └── DocumentContext.jsx
├── services/
│   ├── api.js (HTTP client)
│   ├── websocket.js (WebSocket manager)
│   └── fileConverter.js (doc preview helpers)
├── styles/
│   ├── App.css
│   ├── components.css
│   └── responsive.css
├── App.jsx
└── main.jsx
```

## Core Component Examples

### 1. Dashboard Component

```jsx
// src/components/Dashboard/Dashboard.jsx
import { useState, useEffect } from "react";
import { useDocuments } from "../../hooks/useDocuments";
import { useWebSocket } from "../../hooks/useWebSocket";
import DocumentGrid from "./DocumentGrid";
import DocumentView from "../DocumentView/DocumentView";
import Filters from "../Filters/Filters";

export default function Dashboard() {
  const [filters, setFilters] = useState({
    dateFrom: null,
    dateTo: null,
    person: "",
    subject: "",
  });
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [viewMode, setViewMode] = useState("grid"); // grid or list

  const { documents, loading, error, refetch } = useDocuments(filters);
  const { connected } = useWebSocket("ws://localhost:8080", () => refetch());

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Document Monitoring & Tracking</h1>
        <span className={`status ${connected ? "connected" : "disconnected"}`}>
          {connected ? "🟢 Live" : "🔴 Offline"}
        </span>
      </div>

      <div className="dashboard-layout">
        <aside className="filters-sidebar">
          <Filters onFilterChange={setFilters} />
        </aside>

        <main className="dashboard-content">
          {loading && <p>Loading documents...</p>}
          {error && <p className="error">{error}</p>}

          <div className="view-controls">
            <button
              onClick={() => setViewMode("grid")}
              className={viewMode === "grid" ? "active" : ""}
            >
              Grid View
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={viewMode === "list" ? "active" : ""}
            >
              List View
            </button>
          </div>

          <DocumentGrid
            documents={documents}
            viewMode={viewMode}
            onSelectDoc={setSelectedDoc}
          />
        </main>
      </div>

      {selectedDoc && (
        <DocumentView
          document={selectedDoc}
          onClose={() => setSelectedDoc(null)}
        />
      )}
    </div>
  );
}
```

### 2. DocumentCard Component

```jsx
// src/components/Dashboard/DocumentCard.jsx
import { useState } from "react";
import EditModule from "../EditModule/EditModule";
import "./DocumentCard.css";

export default function DocumentCard({ doc, onSelect, onEdit }) {
  const [isEditing, setIsEditing] = useState(false);

  const handleEdit = () => setIsEditing(true);
  const handleSave = (updatedDoc) => {
    onEdit(updatedDoc);
    setIsEditing(false);
  };

  return (
    <div className="document-card" onClick={() => onSelect(doc)}>
      <div className="card-header">
        <h3>{doc.filename}</h3>
        <span className={`label-badge color-${doc.color}`}>{doc.label}</span>
      </div>

      <div className="card-meta">
        <p>
          <strong>Person:</strong> {doc.person}
        </p>
        <p>
          <strong>Subject:</strong> {doc.subject}
        </p>
        <p>
          <strong>Date:</strong>{" "}
          {new Date(doc.uploadedDate).toLocaleDateString()}
        </p>
      </div>

      <div className="card-remarks">
        <p>{doc.remarks}</p>
      </div>

      <div className="card-actions">
        <button
          className="btn-edit"
          onClick={(e) => {
            e.stopPropagation();
            handleEdit();
          }}
        >
          Edit
        </button>
      </div>

      {isEditing && (
        <EditModule
          document={doc}
          onSave={handleSave}
          onCancel={() => setIsEditing(false)}
        />
      )}
    </div>
  );
}
```

### 3. Filters Component

```jsx
// src/components/Filters/Filters.jsx
import { useState, useEffect } from "react";
import DateRangeFilter from "./DateRangeFilter";
import PersonFilter from "./PersonFilter";
import SubjectFilter from "./SubjectFilter";
import "./Filters.css";

export default function Filters({ onFilterChange }) {
  const [filters, setFilters] = useState({
    dateFrom: null,
    dateTo: null,
    person: "",
    subject: "",
  });

  useEffect(() => {
    onFilterChange(filters);
  }, [filters]);

  const resetFilters = () => {
    setFilters({
      dateFrom: null,
      dateTo: null,
      person: "",
      subject: "",
    });
  };

  return (
    <aside className="filters">
      <div className="filters-header">
        <h2>Filters</h2>
        <button className="btn-reset" onClick={resetFilters}>
          Reset
        </button>
      </div>

      <DateRangeFilter
        value={{ from: filters.dateFrom, to: filters.dateTo }}
        onChange={(dateFrom, dateTo) =>
          setFilters({ ...filters, dateFrom, dateTo })
        }
      />

      <PersonFilter
        value={filters.person}
        onChange={(person) => setFilters({ ...filters, person })}
      />

      <SubjectFilter
        value={filters.subject}
        onChange={(subject) => setFilters({ ...filters, subject })}
      />

      <div className="filter-stats">
        <p>Filters applied: {Object.values(filters).filter(Boolean).length}</p>
      </div>
    </aside>
  );
}
```

### 4. DocumentView Component

```jsx
// src/components/DocumentView/DocumentView.jsx
import { useState } from "react";
import DocumentPreview from "./DocumentPreview";
import MetadataPanel from "./MetadataPanel";
import RemarksPanel from "./RemarksPanel";
import "./DocumentView.css";

export default function DocumentView({ document, onClose }) {
  const [activeTab, setActiveTab] = useState("preview"); // preview, metadata, history

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content document-view"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>{document.filename}</h2>
          <button className="btn-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="view-tabs">
          <button
            className={`tab ${activeTab === "preview" ? "active" : ""}`}
            onClick={() => setActiveTab("preview")}
          >
            Preview
          </button>
          <button
            className={`tab ${activeTab === "metadata" ? "active" : ""}`}
            onClick={() => setActiveTab("metadata")}
          >
            Details
          </button>
          <button
            className={`tab ${activeTab === "history" ? "active" : ""}`}
            onClick={() => setActiveTab("history")}
          >
            Edit History
          </button>
        </div>

        <div className="modal-body">
          {activeTab === "preview" && <DocumentPreview doc={document} />}
          {activeTab === "metadata" && (
            <div className="metadata-section">
              <MetadataPanel document={document} />
              <RemarksPanel document={document} />
            </div>
          )}
          {activeTab === "history" && (
            <div className="history-section">
              <h3>Edit History</h3>
              {document.edits?.length > 0 ? (
                <ul className="history-list">
                  {document.edits.map((edit, idx) => (
                    <li key={idx}>
                      <strong>{edit.field}</strong>: "{edit.oldValue}" → "
                      {edit.newValue}"
                      <span className="edit-time">
                        {new Date(edit.timestamp).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No edits yet.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```

### 5. EditModule Component

```jsx
// src/components/EditModule/EditModule.jsx
import { useState } from "react";
import MetadataForm from "./MetadataForm";
import RemarksEditor from "./RemarksEditor";
import LabelColorPicker from "./LabelColorPicker";
import { api } from "../../services/api";
import "./EditModule.css";

export default function EditModule({ document, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    person: document.person || "",
    subject: document.subject || "",
    remarks: document.remarks || "",
    label: document.label || "Pending",
    color: document.color || "#FF6B6B",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const response = await api.put(`/documents/${document.docId}`, formData);
      onSave(response.data.updatedDoc);
    } catch (err) {
      setError(err.message || "Failed to save document");
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div
        className="modal-content edit-module"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>Edit Document: {document.filename}</h2>
          <button className="btn-close" onClick={onCancel}>
            ×
          </button>
        </div>

        <div className="modal-body">
          {error && <div className="error-message">{error}</div>}

          <MetadataForm formData={formData} onChange={handleChange} />

          <RemarksEditor
            remarks={formData.remarks}
            onChange={(remarks) => handleChange("remarks", remarks)}
          />

          <LabelColorPicker
            label={formData.label}
            color={formData.color}
            onLabelChange={(label) => handleChange("label", label)}
            onColorChange={(color) => handleChange("color", color)}
          />
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn-save" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
```

## Custom Hooks

### useWebSocket Hook

```jsx
// src/hooks/useWebSocket.js
import { useEffect, useState, useCallback } from "react";

export function useWebSocket(url, onUpdate) {
  const [connected, setConnected] = useState(false);
  const [ws, setWs] = useState(null);

  useEffect(() => {
    const socket = new WebSocket(url);

    socket.onopen = () => {
      setConnected(true);
      console.log("WebSocket connected");
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (
        data.type === "document.created" ||
        data.type === "document.updated"
      ) {
        onUpdate?.(data);
      }
    };

    socket.onclose = () => {
      setConnected(false);
      console.log("WebSocket disconnected");
      // Auto-reconnect after 5 seconds
      setTimeout(() => {}, 5000);
    };

    setWs(socket);
    return () => socket.close();
  }, [url, onUpdate]);

  return { connected, ws };
}
```

### useDocuments Hook

```jsx
// src/hooks/useDocuments.js
import { useEffect, useState } from "react";
import { api } from "../services/api";

export function useDocuments(filters) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filters.dateFrom) params.append("dateFrom", filters.dateFrom);
      if (filters.dateTo) params.append("dateTo", filters.dateTo);
      if (filters.person) params.append("person", filters.person);
      if (filters.subject) params.append("subject", filters.subject);

      const response = await api.get(`/documents?${params}`);
      setDocuments(response.data);
    } catch (err) {
      setError(err.message || "Failed to fetch documents");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, [filters]);

  return { documents, loading, error, refetch: fetch };
}
```

## Styling Strategy

### Color Label System

```css
/* src/styles/components.css */

.label-badge {
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 600;
}

.color-FF6B6B {
  background: #ffe5e5;
  color: #c92a2a;
} /* Red */
.color-FFD93D {
  background: #fff3c0;
  color: #d9a000;
} /* Yellow */
.color-51CF66 {
  background: #d3f9d8;
  color: #2b8a3e;
} /* Green */
.color-748FFC {
  background: #e5e7f0;
  color: #4c6ef5;
} /* Blue */
.color-FF922B {
  background: #ffe8cc;
  color: #d9480f;
} /* Orange */
```

## State Management Architecture

### Option 1: React Context (Recommended for MVP)

```jsx
// src/context/DocumentContext.jsx
import { createContext, useReducer } from "react";

export const DocumentContext = createContext();

const initialState = {
  documents: [],
  selectedDoc: null,
  filters: {},
  loading: false,
};

function documentReducer(state, action) {
  switch (action.type) {
    case "SET_DOCUMENTS":
      return { ...state, documents: action.payload };
    case "SELECT_DOCUMENT":
      return { ...state, selectedDoc: action.payload };
    case "UPDATE_DOCUMENT":
      return {
        ...state,
        documents: state.documents.map((doc) =>
          doc.docId === action.payload.docId ? action.payload : doc,
        ),
      };
    default:
      return state;
  }
}

export function DocumentProvider({ children }) {
  const [state, dispatch] = useReducer(documentReducer, initialState);
  return (
    <DocumentContext.Provider value={{ state, dispatch }}>
      {children}
    </DocumentContext.Provider>
  );
}
```

## Testing Strategy

```jsx
// src/components/Dashboard/__tests__/Dashboard.test.jsx
import { render, screen } from "@testing-library/react";
import Dashboard from "../Dashboard";

describe("Dashboard", () => {
  test("renders dashboard title", () => {
    render(<Dashboard />);
    expect(screen.getByText(/Document Monitoring/i)).toBeInTheDocument();
  });

  test("displays WebSocket connection status", () => {
    render(<Dashboard />);
    expect(screen.getByText(/🔴 Offline|🟢 Live/)).toBeInTheDocument();
  });
});
```

---

## Implementation Checklist

- [ ] Set up component directory structure
- [ ] Create base components (Modal, Button, Input)
- [ ] Implement Dashboard & DocumentGrid
- [ ] Build Filters components
- [ ] Create DocumentView modal
- [ ] Build EditModule (SLOE)
- [ ] Implement custom hooks (useWebSocket, useDocuments)
- [ ] Set up API client (axios/fetch)
- [ ] Add WebSocket integration
- [ ] Style with CSS modules
- [ ] Add unit tests
- [ ] Performance optimization (memo, lazy loading)
- [ ] Accessibility audit (a11y)
