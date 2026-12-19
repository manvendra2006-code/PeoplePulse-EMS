import React from 'react';
import { X, Pencil, Trash2 } from 'lucide-react';

function getInitials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

const STATUS_LABELS = {
  ACTIVE: 'Active',
  ON_LEAVE: 'On Leave',
  INACTIVE: 'Inactive',
};

export default function EmployeeDrawer({
  employee,
  formatMoney,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  if (!employee) return null;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()} aria-label="Employee details">
        <div className="modal-header">
          <h3>Employee Profile</h3>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close profile">
            <X size={18} />
          </button>
        </div>

        <div className="drawer-profile">
          <div className="avatar large">{getInitials(employee.name)}</div>
          <div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{employee.name}</h4>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              {employee.designation || 'Team Member'} · {employee.department}
            </p>
            <span className={`badge ${employee.status}`} style={{ marginTop: 8 }}>
              {STATUS_LABELS[employee.status] || employee.status}
            </span>
          </div>
        </div>

        <div className="detail-list">
          <div className="detail-row">
            <span className="detail-label">Employee ID</span>
            <span className="detail-value">#{employee.id}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Work Email</span>
            <span className="detail-value">{employee.email || 'Not provided'}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Phone</span>
            <span className="detail-value">{employee.phone || 'Not provided'}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Department</span>
            <span className="detail-value">{employee.department}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Location</span>
            <span className="detail-value">{employee.location || 'Not specified'}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Annual Salary</span>
            <span className="detail-value">{formatMoney(employee.salary)}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Joining Date</span>
            <span className="detail-value">{employee.joinDate || '—'}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Quick Status</span>
            <select
              className="select"
              style={{ width: 'auto', padding: '5px 10px' }}
              value={employee.status || 'ACTIVE'}
              onChange={(e) => onStatusChange(employee.id, e.target.value)}
            >
              <option value="ACTIVE">Active</option>
              <option value="ON_LEAVE">On Leave</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>

        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onDelete(employee)}
          >
            <Trash2 size={16} />
            Remove
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onEdit(employee)}
          >
            <Pencil size={16} />
            Edit Details
          </button>
        </div>
      </aside>
    </div>
  );
}
