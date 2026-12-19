import React from 'react';
import {
  Search,
  ArrowUpDown,
  Eye,
  Pencil,
  Trash2,
  Users,
  Plus,
} from 'lucide-react';

function getInitials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'ON_LEAVE', label: 'On Leave' },
  { value: 'INACTIVE', label: 'Inactive' },
];

const STATUS_LABELS = {
  ACTIVE: 'Active',
  ON_LEAVE: 'On Leave',
  INACTIVE: 'Inactive',
};

export default function EmployeeTable({
  employees = [],
  departments = [],
  loading,
  search,
  department,
  status,
  sortBy,
  sortDir,
  page,
  size,
  totalPages,
  totalElements,
  formatMoney,
  onSearchChange,
  onDepartmentChange,
  onStatusChange,
  onSortChange,
  onPageChange,
  onPageSizeChange,
  onView,
  onEdit,
  onDelete,
  onAddNew,
}) {
  const renderSortHeader = (label, field) => {
    const active = sortBy === field;
    return (
      <th
        className="sortable"
        onClick={() => onSortChange(field)}
        title={`Sort by ${label}`}
      >
        <span className="th-inner" style={{ color: active ? 'var(--primary)' : undefined }}>
          {label}
          <ArrowUpDown size={13} />
          {active && (
            <span style={{ fontSize: '0.68rem' }}>{sortDir === 'asc' ? '↑' : '↓'}</span>
          )}
        </span>
      </th>
    );
  };

  return (
    <section className="card">
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <Search size={16} />
            <input
              className="input"
              placeholder="Search by name, email, role, or location..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>

          <select
            className="select filter-select"
            value={department}
            onChange={(e) => onDepartmentChange(e.target.value)}
            aria-label="Filter by department"
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        <div className="status-pills" role="group" aria-label="Filter by status">
          {STATUS_FILTERS.map((item) => (
            <button
              key={item.label}
              type="button"
              className={`pill ${status === item.value ? 'active' : ''}`}
              onClick={() => onStatusChange(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="empty-state">
          <p>Loading employee directory...</p>
        </div>
      ) : employees.length === 0 ? (
        <div className="empty-state">
          <Users size={36} style={{ margin: '0 auto', opacity: 0.55 }} />
          <h4>No matching employees found</h4>
          <p style={{ marginBottom: 16 }}>
            Try adjusting your search or filters, or add a new team member.
          </p>
          <button type="button" className="btn btn-primary" onClick={onAddNew}>
            <Plus size={16} />
            Add Employee
          </button>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {renderSortHeader('ID', 'id')}
                {renderSortHeader('Employee', 'name')}
                {renderSortHeader('Department', 'department')}
                <th>Location</th>
                {renderSortHeader('Salary', 'salary')}
                {renderSortHeader('Status', 'status')}
                {renderSortHeader('Joined', 'joinDate')}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id}>
                  <td style={{ color: 'var(--text-muted)', fontWeight: 600 }}>#{emp.id}</td>
                  <td>
                    <div className="emp-cell" onClick={() => onView(emp)}>
                      <div className="avatar">{getInitials(emp.name)}</div>
                      <div>
                        <div className="emp-name">{emp.name}</div>
                        <div className="emp-sub">
                          {emp.designation || emp.email || 'Team Member'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="badge dept">{emp.department}</span>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{emp.location || '—'}</td>
                  <td className="salary-cell">{formatMoney(emp.salary)}</td>
                  <td>
                    <span className={`badge ${emp.status || 'ACTIVE'}`}>
                      {STATUS_LABELS[emp.status] || emp.status || 'Active'}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{emp.joinDate || '—'}</td>
                  <td>
                    <div className="actions-cell">
                      <button
                        type="button"
                        className="btn-icon"
                        title="View Profile"
                        onClick={() => onView(emp)}
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        title="Edit Employee"
                        onClick={() => onEdit(emp)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon danger"
                        title="Delete Employee"
                        onClick={() => onDelete(emp)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="pagination-bar">
        <div>
          Showing <strong>{employees.length}</strong> of <strong>{totalElements}</strong>{' '}
          employees
        </div>

        <div className="pagination-controls">
          <select
            className="select"
            style={{ width: 'auto', padding: '5px 10px', marginRight: 8 }}
            value={size}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            aria-label="Rows per page"
          >
            <option value={6}>6 / page</option>
            <option value={8}>8 / page</option>
            <option value={15}>15 / page</option>
            <option value={30}>30 / page</option>
          </select>

          <button
            type="button"
            className="page-btn"
            disabled={page <= 0}
            onClick={() => onPageChange(page - 1)}
          >
            Prev
          </button>

          {Array.from({ length: Math.max(totalPages, 1) }, (_, idx) => idx).map((idx) => (
            <button
              key={idx}
              type="button"
              className={`page-btn ${page === idx ? 'active' : ''}`}
              onClick={() => onPageChange(idx)}
            >
              {idx + 1}
            </button>
          ))}

          <button
            type="button"
            className="page-btn"
            disabled={page >= totalPages - 1}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
