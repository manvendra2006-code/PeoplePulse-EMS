import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const DEFAULT_FORM = {
  name: '',
  email: '',
  department: '',
  designation: '',
  salary: '',
  phone: '',
  location: '',
  status: 'ACTIVE',
  joinDate: new Date().toISOString().slice(0, 10),
};

const SUGGESTED_DEPARTMENTS = [
  'Engineering',
  'Product',
  'Design',
  'Human Resources',
  'Finance',
  'Marketing',
  'Sales',
  'Operations',
];

export default function EmployeeModal({
  open,
  employee,
  departments = [],
  submitting,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (employee) {
      setForm({
        name: employee.name || '',
        email: employee.email || '',
        department: employee.department || '',
        designation: employee.designation || '',
        salary: employee.salary ?? '',
        phone: employee.phone || '',
        location: employee.location || '',
        status: employee.status || 'ACTIVE',
        joinDate: employee.joinDate || new Date().toISOString().slice(0, 10),
      });
    } else {
      setForm({
        ...DEFAULT_FORM,
        joinDate: new Date().toISOString().slice(0, 10),
      });
    }
    setErrors({});
    setServerError('');
  }, [open, employee]);

  if (!open) return null;

  const departmentChoices = Array.from(
    new Set([...SUGGESTED_DEPARTMENTS, ...departments])
  ).sort();

  const validateClient = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = 'Name must be at least 2 characters';
    }
    if (!form.department.trim() || form.department.trim().length < 2) {
      next.department = 'Department is required';
    }
    const salaryNum = Number(form.salary);
    if (!form.salary || Number.isNaN(salaryNum) || salaryNum <= 0) {
      next.salary = 'Salary must be greater than 0';
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validateClient()) return;

    try {
      await onSubmit({
        name: form.name.trim(),
        email: form.email.trim() || null,
        department: form.department.trim(),
        designation: form.designation.trim() || null,
        salary: Number(form.salary),
        phone: form.phone.trim() || null,
        location: form.location.trim() || null,
        status: form.status,
        joinDate: form.joinDate || null,
      });
    } catch (err) {
      if (err.validationErrors && Object.keys(err.validationErrors).length > 0) {
        setErrors(err.validationErrors);
      }
      setServerError(err.message || 'Unable to save employee.');
    }
  };

  return (
    <div className="backdrop" role="dialog" aria-modal="true" aria-labelledby="emp-modal-title">
      <div className="modal">
        <div className="modal-header">
          <h3 id="emp-modal-title">
            {employee ? `Edit Employee · ${employee.name}` : 'Add New Employee'}
          </h3>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {serverError && (
              <div className="alert-banner" style={{ marginBottom: 16 }}>
                <span>{serverError}</span>
              </div>
            )}

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="emp-name">Full Name *</label>
                <input
                  id="emp-name"
                  className="input"
                  placeholder="e.g. Aarav Sharma"
                  value={form.name}
                  onChange={handleChange('name')}
                  required
                />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="emp-email">Work Email</label>
                <input
                  id="emp-email"
                  type="email"
                  className="input"
                  placeholder="e.g. aarav@company.com"
                  value={form.email}
                  onChange={handleChange('email')}
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="emp-dept">Department *</label>
                <input
                  id="emp-dept"
                  list="department-options"
                  className="input"
                  placeholder="e.g. Engineering"
                  value={form.department}
                  onChange={handleChange('department')}
                  required
                />
                <datalist id="department-options">
                  {departmentChoices.map((dept) => (
                    <option key={dept} value={dept} />
                  ))}
                </datalist>
                {errors.department && <span className="field-error">{errors.department}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="emp-designation">Designation / Role</label>
                <input
                  id="emp-designation"
                  className="input"
                  placeholder="e.g. Senior Backend Engineer"
                  value={form.designation}
                  onChange={handleChange('designation')}
                />
                {errors.designation && <span className="field-error">{errors.designation}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="emp-salary">Annual Salary *</label>
                <input
                  id="emp-salary"
                  type="number"
                  min="1"
                  step="any"
                  className="input"
                  placeholder="e.g. 120000"
                  value={form.salary}
                  onChange={handleChange('salary')}
                  required
                />
                {errors.salary && <span className="field-error">{errors.salary}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="emp-status">Employment Status</label>
                <select
                  id="emp-status"
                  className="select"
                  value={form.status}
                  onChange={handleChange('status')}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="ON_LEAVE">On Leave</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="emp-phone">Phone Number</label>
                <input
                  id="emp-phone"
                  className="input"
                  placeholder="e.g. +91 98765 43210"
                  value={form.phone}
                  onChange={handleChange('phone')}
                />
                {errors.phone && <span className="field-error">{errors.phone}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="emp-location">Location</label>
                <input
                  id="emp-location"
                  className="input"
                  placeholder="e.g. Bengaluru / Remote"
                  value={form.location}
                  onChange={handleChange('location')}
                />
                {errors.location && <span className="field-error">{errors.location}</span>}
              </div>

              <div className="form-group full">
                <label htmlFor="emp-join">Joining Date</label>
                <input
                  id="emp-join"
                  type="date"
                  className="input"
                  value={form.joinDate}
                  onChange={handleChange('joinDate')}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : employee ? 'Save Changes' : 'Create Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
