# 📄 Monitoring and Tracking For Digital Documents (MTDD)

## Frontend - React + Vite Application

This is the **Phase 1 MVP** frontend for the Document Monitoring & Tracking system.

---

## 🚀 Quick Start

### Prerequisites

- Node.js 14+ and npm 6+
- PHP 7.4+ (for backend)
- A backend server running on `http://localhost:8000`

### Installation & Setup

```bash
# Clone or navigate to the project
cd MonitoringAndTracking

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Update .env with your backend URL (if different)
# VITE_API_BASE_URL=http://localhost:8000/api
```

### Running the Development Server

```bash
npm run dev
```

The app will be available at **http://localhost:5174**

### Building for Production

```bash
npm run build

# Preview production build locally
npm run preview
```

---

## 📁 Project Structure

```
src/
├── components/
│   ├── Dashboard/           # Main dashboard & document list
│   │   ├── Dashboard.jsx
│   │   ├── DocumentGrid.jsx
│   │   ├── DocumentCard.jsx
│   │   └── *.css
│   ├── Filters/             # Filter sidebar
│   │   ├── Filters.jsx
│   │   └── Filters.css
│   ├── DocumentView/        # Document detail modal
│   │   ├── DocumentView.jsx
│   │   └── DocumentView.css
│   ├── EditModule/          # Edit & upload modals
│   │   ├── EditModule.jsx
│   │   ├── UploadModal.jsx
│   │   └── *.css
│   ├── Header/              # App header with status
│   │   ├── Header.jsx
│   │   └── Header.css
│   └── shared/              # Reusable components
│       ├── Modal.jsx
│       ├── Button.jsx
│       ├── Input.jsx
│       └── *.css
├── hooks/                   # Custom React hooks
│   ├── useDocuments.js      # Fetch & filter documents
│   ├── useWebSocket.js      # WebSocket connection (Phase 2)
│   └── useLocalStorage.js   # Persist user preferences
├── services/
│   └── api.js              # API client & endpoints
├── App.jsx                 # Main app component
├── main.jsx                # Entry point
├── App.css                 # Global styles
└── index.css               # CSS reset & variables
```

---

## ✨ Current Features (Phase 1 MVP)

### ✅ Dashboard

- Grid and list view modes
- Document cards with metadata display
- Click to view full document details
- Empty state with helpful messages
- Loading and error states

### ✅ Upload

- Modal form for uploading documents
- Support for .docx, .pdf, .xlsx files (backend validates)
- Metadata input (person, subject, remarks)
- File size validation (frontend)
- Success/error handling

### ✅ Filtering

- Filter by date range (from/to)
- Filter by person name (partial match)
- Filter by subject (partial match)
- Combined filters
- Reset filters button
- Active filter counter

### ✅ Document View

- Modal with tabs:
  - **Details**: Full metadata display
  - **History**: Edit change log (when available)
- Close button and click-outside to close
- Format dates for readability

### ✅ Edit (SLOE Module)

- Edit button on each document card
- Modal form for updating:
  - Person name
  - Subject
  - Remarks
  - Label
  - Color coding (5 preset colors)
- Live color preview
- Save and cancel actions

### 📋 UI/UX

- Responsive design (desktop, tablet, mobile)
- Color-coded labels by priority
- Status indicator (offline for now)
- Smooth animations and transitions
- Accessibility support
- Dark mode ready (CSS variables)

---

## 🔧 Configuration

### Environment Variables

Create a `.env` file (copy from `.env.example`):

```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_WS_URL=ws://localhost:8080
VITE_APP_ENV=development
```

### API Endpoints Used

The frontend expects these endpoints from the backend:

```
POST   /api/documents/upload          # Upload new document
GET    /api/documents                 # Get documents with filters
GET    /api/documents/{docId}         # Get single document details
GET    /api/documents/{docId}/history # Get edit history
PUT    /api/documents/{docId}         # Update document metadata
DELETE /api/documents/{docId}         # Delete document
```

See `src/services/api.js` for the API client implementation.

---

## 🎨 Styling

### Color Scheme

```css
Primary:     #4c6ef5 (Blue)
Secondary:   #748ffc (Light Blue)
Success:     #51cf66 (Green)
Warning:     #ffd93d (Yellow)
Danger:      #ff6b6b (Red)
```

### Label Colors (Document Status)

- **Red** (#FF6B6B): Urgent/Important
- **Yellow** (#FFD93D): Pending/In Progress
- **Green** (#51CF66): Approved/Complete
- **Blue** (#748FFC): Under Review
- **Orange** (#FF922B): Attention Needed

### Responsive Breakpoints

- `768px`: Mobile/Tablet
- `1024px`: Small Desktop

---

## 🧪 Testing the Frontend

### Manual Testing Checklist

#### Without Backend

1. Open `http://localhost:5174`
2. You'll see "No documents found" (API not available)
3. All UI components render correctly
4. Filters UI works (though no data)
5. Upload modal opens and closes

#### With Backend Running

1. Start backend on `http://localhost:8000`
2. Refresh the app
3. Upload a document via modal
4. Verify it appears in the dashboard
5. Click on a document to view details
6. Try editing metadata
7. Use filters to search documents

### Development Tools

```bash
# Lint code
npm run lint

# Run tests (when available)
npm test

# Check for errors
npm run build --debug
```

---

## 🔮 Phase 2: Real-Time Features (Coming Soon)

The following features are planned for Phase 2:

- [ ] WebSocket integration for real-time updates
- [ ] Live document sync across multiple clients
- [ ] Connection status indicator
- [ ] Edit history with timestamps and author info
- [ ] Collaborative editing indicators
- [ ] Full-text search

**WebSocket Hook Available**: `src/hooks/useWebSocket.js` (currently disabled for MVP)

---

## 📚 Component Documentation

### Dashboard Component

```jsx
<Dashboard onUploadClick={handleUploadClick} />
```

**Props:**

- `onUploadClick`: Callback when upload button is clicked

**State Managed:**

- Document list with filters
- Selected document for viewing
- View mode (grid/list)
- Filter preferences (persisted in localStorage)

### DocumentCard Component

```jsx
<DocumentCard
  doc={document}
  onSelect={handleSelect}
  onDocumentUpdate={handleUpdate}
/>
```

**Props:**

- `doc`: Document object with metadata
- `onSelect`: Callback when card is clicked
- `onDocumentUpdate`: Callback after editing

### DocumentView Modal

```jsx
<DocumentView document={document} onClose={handleClose} />
```

**Props:**

- `document`: Selected document to display
- `onClose`: Callback to close modal

### EditModule Modal

```jsx
<EditModule document={document} onSave={handleSave} onCancel={handleCancel} />
```

**Props:**

- `document`: Document being edited
- `onSave`: Callback with updated data
- `onCancel`: Callback to close without saving

### UploadModal

```jsx
<UploadModal isOpen={boolean} onClose={handleClose} onSuccess={handleSuccess} />
```

**Props:**

- `isOpen`: Whether modal is visible
- `onClose`: Callback to close modal
- `onSuccess`: Callback after successful upload

---

## 🪝 Custom Hooks

### useDocuments

Fetches and filters documents from the API.

```jsx
const { documents, loading, error, refetch } = useDocuments(filters);
```

### useLocalStorage

Persists data in browser localStorage.

```jsx
const [viewMode, setViewMode] = useLocalStorage("viewMode", "grid");
```

### useWebSocket (Phase 2)

Manages WebSocket connection for real-time updates.

```jsx
const { connected, ws } = useWebSocket(url, onUpdate);
```

---

## 🐛 Troubleshooting

### "API request failed" / "404 errors"

- **Solution**: Ensure backend is running on `http://localhost:8000`
- Check `.env` file has correct `VITE_API_BASE_URL`
- Verify backend is listening on the correct port

### "No documents found" after upload

- **Solution**: Check browser console for API errors
- Verify backend received the upload request
- Check file permissions on backend storage directory

### Styling issues / CSS not loading

- **Solution**: Clear browser cache (Ctrl+Shift+Delete)
- Restart dev server (`npm run dev`)
- Check browser DevTools for CSS errors

### Updates not reflecting after edit

- **Solution**: Ensure the PUT endpoint returns the updated document
- Check that `onDocumentUpdate` callback is called
- Verify API response format matches expectations

---

## 📞 Support & Resources

### Documentation References

- **React Docs**: https://react.dev/
- **Vite Docs**: https://vitejs.dev/
- **Axios**: https://axios-http.com/

### Project Documentation

See the root folder for:

- `ARCHITECTURE.md` - System design overview
- `REACT_COMPONENTS.md` - Component implementation details
- `PHP_BACKEND.md` - Backend API guide
- `DATA_SCHEMA.md` - Data models & API contracts
- `QUICK_START.md` - Implementation roadmap

---

## 🚀 Next Steps

1. **Set up the backend**:
   - Follow instructions in `PHP_BACKEND.md`
   - Create storage directories
   - Start PHP server on port 8000

2. **Test the integration**:
   - Upload a document
   - Verify it appears in dashboard
   - Test filtering and editing

3. **Phase 2 Preparation**:
   - Review WebSocket setup in `QUICK_START.md`
   - Test real-time feature requirements

4. **Customization**:
   - Add your organization's branding
   - Customize colors in `src/App.css`
   - Add custom labels or fields

---

## 📜 License & Credits

This project is part of the **Monitoring and Tracking For Digital Documents** system.

Built with:

- **React 19.2**
- **Vite 8.0**
- **Axios** for API calls
- **CSS3** for styling

---

**Ready to go! Start the backend and visit http://localhost:5174** 🎉
