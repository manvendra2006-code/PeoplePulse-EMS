import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  BarChart3,
  Plus,
  Download,
  RefreshCw,
  Sun,
  Moon,
  Briefcase,
} from 'lucide-react';
import {
  fetchEmployeesPaged,
  fetchAllEmployees,
  fetchEmployeeStats,
  fetchDepartments,
  createEmployee,
  updateEmployee,
  updateEmployeeStatus,
  deleteEmployee,
} from './api/employeeApi';
import StatsCards from './components/StatsCards';
import DepartmentChart from './components/DepartmentChart';
import EmployeeTable from './components/EmployeeTable';
import EmployeeModal from './components/EmployeeModal';
import EmployeeDrawer from './components/EmployeeDrawer';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import Toast from './components/Toast';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [theme, setTheme] = useState(() => localStorage.getItem('ems_theme') || 'light');
  const [currency, setCurrency] = useState(() => localStorage.getItem('ems_currency') || 'INR');

  // Query state
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('id');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(8);

  // Data state
  const [employees, setEmployees] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [stats, setStats] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Modal & Drawer state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [viewingEmployee, setViewingEmployee] = useState(null);
  const [deletingEmployee, setDeletingEmployee] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ems_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('ems_currency', currency);
  }, [currency]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(0);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const formatMoney = useMemo(() => {
    const formatter = new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    });
    return (value) => formatter.format(Number(value) || 0);
  }, [currency]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [pageData, statsData, deptData] = await Promise.all([
        fetchEmployeesPaged({
          search: debouncedSearch,
          department,
          status,
          page,
          size,
          sortBy,
          sortDir,
        }),
        fetchEmployeeStats(),
        fetchDepartments(),
      ]);

      setEmployees(pageData.content || []);
      const pageMeta = pageData.page || pageData;
      setTotalPages(Math.max(pageMeta.totalPages ?? 1, 1));
      setTotalElements(pageMeta.totalElements ?? 0);
      setStats(statsData);
      setDepartments(deptData || []);
      setApiConnected(true);
    } catch (err) {
      setApiConnected(false);
      setLoadError(
        err.message || 'Could not reach the backend server. Ensure Spring Boot is running on port 8080.'
      );
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, department, status, page, size, sortBy, sortDir]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSortChange = (field) => {
    if (sortBy === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDir('asc');
    }
    setPage(0);
  };

  const handleDepartmentChange = (value) => {
    setDepartment(value);
    setPage(0);
  };

  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(0);
  };

  const handleOpenAdd = () => {
    setEditingEmployee(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (emp) => {
    setViewingEmployee(null);
    setEditingEmployee(emp);
    setModalOpen(true);
  };

  const handleSaveEmployee = async (payload) => {
    setSubmitting(true);
    try {
      if (editingEmployee) {
        const updated = await updateEmployee(editingEmployee.id, payload);
        showToast(`Updated ${updated.name}`);
      } else {
        const created = await createEmployee(payload);
        showToast(`Added ${created.name} to ${created.department}`);
      }
      setModalOpen(false);
      setEditingEmployee(null);
      await loadData();
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (id, nextStatus) => {
    try {
      const updated = await updateEmployeeStatus(id, nextStatus);
      setViewingEmployee(updated);
      showToast(`Status updated to ${nextStatus.replace('_', ' ')}`);
      await loadData();
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingEmployee) return;
    setSubmitting(true);
    try {
      await deleteEmployee(deletingEmployee.id);
      showToast(`Removed ${deletingEmployee.name}`);
      if (viewingEmployee?.id === deletingEmployee.id) {
        setViewingEmployee(null);
      }
      setDeletingEmployee(null);
      if (employees.length === 1 && page > 0) {
        setPage((prev) => prev - 1);
      } else {
        await loadData();
      }
    } catch (err) {
      showToast(err.message || 'Failed to delete employee', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleExportCsv = async () => {
    try {
      const rows = await fetchAllEmployees({
        search: debouncedSearch,
        department,
        status,
      });

      const headers = [
        'ID',
        'Name',
        'Email',
        'Department',
        'Designation',
        'Salary',
        'Phone',
        'Location',
        'Status',
        'Join Date',
      ];
      const escape = (val) => `"${String(val ?? '').replaceAll('"', '""')}"`;
      const csvLines = [
        headers.join(','),
        ...rows.map((emp) =>
          [
            emp.id,
            emp.name,
            emp.email,
            emp.department,
            emp.designation,
            emp.salary,
            emp.phone,
            emp.location,
            emp.status,
            emp.joinDate,
          ]
            .map(escape)
            .join(',')
        ),
      ];

      const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `employees-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      showToast(`Exported ${rows.length} employee records`);
    } catch (err) {
      showToast(err.message || 'CSV export failed', 'error');
    }
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Briefcase size={20} />
          </div>
          <div>
            <h1>PeoplePulse</h1>
            <span>Employee Management</span>
          </div>
        </div>

        <nav className="nav-list" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <LayoutDashboard size={18} />
            Dashboard Overview
          </button>
          <button
            type="button"
            className={`nav-item ${activeTab === 'directory' ? 'active' : ''}`}
            onClick={() => setActiveTab('directory')}
          >
            <Users size={18} />
            Employee Directory
          </button>
          <button
            type="button"
            className={`nav-item ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <BarChart3 size={18} />
            Department Analytics
          </button>
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
          </button>

          <div className="api-status">
            <span className={`status-dot ${apiConnected ? '' : 'error'}`} />
            <span>{apiConnected ? 'Spring Boot API Online' : 'API Disconnected'}</span>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-title">
            <h2>
              {activeTab === 'overview' && 'Workforce Overview'}
              {activeTab === 'directory' && 'Employee Directory'}
              {activeTab === 'analytics' && 'Department & Payroll Analytics'}
            </h2>
            <p>Manage team records, compensation, and department distribution in real time</p>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setCurrency((prev) => (prev === 'INR' ? 'USD' : 'INR'))}
              title="Switch currency display"
            >
              {currency === 'INR' ? '₹ INR' : '$ USD'}
            </button>

            <button type="button" className="btn btn-secondary" onClick={handleExportCsv}>
              <Download size={16} />
              Export CSV
            </button>

            <button type="button" className="btn btn-secondary" onClick={loadData}>
              <RefreshCw size={16} />
              Refresh
            </button>

            <button type="button" className="btn btn-primary" onClick={handleOpenAdd}>
              <Plus size={16} />
              Add Employee
            </button>
          </div>
        </header>

        <main className="page-content">
          {loadError && (
            <div className="alert-banner">
              <span>{loadError}</span>
              <button type="button" className="btn btn-secondary" onClick={loadData}>
                Retry
              </button>
            </div>
          )}

          {(activeTab === 'overview' || activeTab === 'analytics') && (
            <StatsCards stats={stats} formatMoney={formatMoney} />
          )}

          {(activeTab === 'overview' || activeTab === 'analytics') && (
            <DepartmentChart
              departments={stats?.departments || []}
              totalEmployees={stats?.totalEmployees || 0}
              selectedDepartment={department}
              onSelectDepartment={handleDepartmentChange}
              formatMoney={formatMoney}
            />
          )}

          {(activeTab === 'overview' || activeTab === 'directory') && (
            <EmployeeTable
              employees={employees}
              departments={departments}
              loading={loading}
              search={searchInput}
              department={department}
              status={status}
              sortBy={sortBy}
              sortDir={sortDir}
              page={page}
              size={size}
              totalPages={totalPages}
              totalElements={totalElements}
              formatMoney={formatMoney}
              onSearchChange={setSearchInput}
              onDepartmentChange={handleDepartmentChange}
              onStatusChange={handleStatusChange}
              onSortChange={handleSortChange}
              onPageChange={setPage}
              onPageSizeChange={(nextSize) => {
                setSize(nextSize);
                setPage(0);
              }}
              onView={setViewingEmployee}
              onEdit={handleOpenEdit}
              onDelete={setDeletingEmployee}
              onAddNew={handleOpenAdd}
            />
          )}
        </main>
      </div>

      <EmployeeModal
        open={modalOpen}
        employee={editingEmployee}
        departments={departments}
        submitting={submitting}
        onClose={() => {
          setModalOpen(false);
          setEditingEmployee(null);
        }}
        onSubmit={handleSaveEmployee}
      />

      <EmployeeDrawer
        employee={viewingEmployee}
        formatMoney={formatMoney}
        onClose={() => setViewingEmployee(null)}
        onEdit={handleOpenEdit}
        onDelete={setDeletingEmployee}
        onStatusChange={handleQuickStatusChange}
      />

      <DeleteConfirmModal
        employee={deletingEmployee}
        loading={submitting}
        onCancel={() => setDeletingEmployee(null)}
        onConfirm={handleConfirmDelete}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
