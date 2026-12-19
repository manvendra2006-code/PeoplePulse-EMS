import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function DeleteConfirmModal({ employee, loading, onCancel, onConfirm }) {
  if (!employee) return null;

  return (
    <div className="backdrop" role="dialog" aria-modal="true" aria-labelledby="delete-title">
      <div className="modal small">
        <div className="modal-header">
          <h3 id="delete-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={20} color="var(--danger)" />
            Confirm Removal
          </h3>
          <button type="button" className="btn-icon" onClick={onCancel} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem' }}>
            Are you sure you want to remove{' '}
            <strong style={{ color: 'var(--text)' }}>{employee.name}</strong> from{' '}
            <strong style={{ color: 'var(--text)' }}>{employee.department}</strong>? This
            action cannot be undone.
          </p>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? 'Removing...' : 'Delete Employee'}
          </button>
        </div>
      </div>
    </div>
  );
}
