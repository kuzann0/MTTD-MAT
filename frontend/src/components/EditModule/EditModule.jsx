import { useState } from 'react';
import { documentAPI } from '../../services/api';
import Modal from '../shared/Modal';
import Input from '../shared/Input';
import Button from '../shared/Button';
import './EditModule.css';

const LABEL_COLORS = [
  { name: 'Red', code: '#FF6B6B' },
  { name: 'Yellow', code: '#FFD93D' },
  { name: 'Green', code: '#51CF66' },
  { name: 'Blue', code: '#748FFC' },
  { name: 'Orange', code: '#FF922B' },
];

export default function EditModule({ document, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    person: document.person || '',
    subject: document.subject || '',
    remarks: document.remarks || '',
    label: document.label || 'Pending',
    color: document.color || '#FF6B6B',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const response = await documentAPI.update(document.docId, formData);
      onSave(response.data.updatedDoc || { ...document, ...formData });
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to save');
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onCancel} size="medium">
      <div className="edit-module">
        <h2>Edit Document: {document.filename}</h2>

        {error && <div className="error-message">⚠️ {error}</div>}

        <div className="edit-form">
          <Input
            label="Person"
            value={formData.person}
            onChange={(value) => handleChange('person', value)}
            placeholder="Enter person name"
          />

          <Input
            label="Subject"
            value={formData.subject}
            onChange={(value) => handleChange('subject', value)}
            placeholder="Enter subject"
          />

          <div className="form-group">
            <label>Remarks</label>
            <textarea
              value={formData.remarks}
              onChange={(e) => handleChange('remarks', e.target.value)}
              placeholder="Add remarks or notes"
              rows="4"
            />
          </div>

          <Input
            label="Label"
            value={formData.label}
            onChange={(value) => handleChange('label', value)}
            placeholder="e.g., Pending, Approved"
          />

          <div className="form-group">
            <label>Label Color</label>
            <div className="color-picker">
              {LABEL_COLORS.map(({ name, code }) => (
                <button
                  key={code}
                  className={`color-option ${formData.color === code ? 'active' : ''}`}
                  style={{ backgroundColor: code }}
                  onClick={() => handleChange('color', code)}
                  title={name}
                />
              ))}
            </div>
            <div className="color-preview">
              <span
                className="preview-badge"
                style={{ backgroundColor: formData.color }}
              >
                {formData.label}
              </span>
            </div>
          </div>
        </div>

        <div className="edit-footer">
          <Button variant="secondary" onClick={onCancel} disabled={saving}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
