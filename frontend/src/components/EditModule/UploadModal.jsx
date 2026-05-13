import { useState } from 'react';
import { documentAPI } from '../../services/api';
import Modal from '../shared/Modal';
import Input from '../shared/Input';
import Button from '../shared/Button';
import { UploadIcon, CloseIcon, CheckIcon } from '../icons/Icons';
import './UploadModal.css';

export default function UploadModal({ isOpen, onClose, onSuccess }) {
  const [file, setFile] = useState(null);
  const [formData, setFormData] = useState({
    person: '',
    subject: '',
    remarks: '',
  });
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const ext = selectedFile.name.split('.').pop().toLowerCase();
      const allowedTypes = ['docx', 'pdf', 'xlsx'];
      
      if (!allowedTypes.includes(ext)) {
        setError(`Invalid file type. Allowed: ${allowedTypes.join(', ')}`);
        setFile(null);
        return;
      }
      
      if (selectedFile.size > 50 * 1024 * 1024) {
        setError('File too large. Maximum size: 50 MB');
        setFile(null);
        return;
      }
      
      setFile(selectedFile);
      setError(null);
    }
  };

  const handleFormChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!file) {
      setError('Please select a file');
      return;
    }

    if (!formData.person || !formData.subject) {
      setError('Person and Subject are required');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const response = await documentAPI.upload(file, formData);
      setFile(null);
      setFormData({ person: '', subject: '', remarks: '' });
      onSuccess?.(response.data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Upload failed');
      setUploading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="medium">
      <div className="upload-modal">
        <h2>Upload Document</h2>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="upload-form">
          <div className="file-input-wrapper">
            <label htmlFor="file-input" className="file-label">
              <div className="file-label-content">
                {file ? (
                  <>
                    <CheckIcon size={24} />
                    <span>{file.name}</span>
                  </>
                ) : (
                  <>
                    <UploadIcon size={28} />
                    <span>Choose File</span>
                  </>
                )}
              </div>
            </label>
            <input
              id="file-input"
              type="file"
              accept=".docx,.pdf,.xlsx"
              onChange={handleFileChange}
              disabled={uploading}
            />
          </div>

          <Input
            label="Person *"
            value={formData.person}
            onChange={(value) => handleFormChange('person', value)}
            placeholder="Your name or person associated"
            disabled={uploading}
          />

          <Input
            label="Subject *"
            value={formData.subject}
            onChange={(value) => handleFormChange('subject', value)}
            placeholder="Document subject"
            disabled={uploading}
          />

          <div className="form-group">
            <label>Remarks (Optional)</label>
            <textarea
              value={formData.remarks}
              onChange={(e) => handleFormChange('remarks', e.target.value)}
              placeholder="Add remarks or notes"
              rows="3"
              disabled={uploading}
            />
          </div>

          <div className="upload-footer">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={uploading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={uploading || !file}
            >
              {uploading ? 'Uploading...' : 'Upload'}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
