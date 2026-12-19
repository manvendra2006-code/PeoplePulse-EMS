import React from 'react';

export default function DepartmentChart({
  departments = [],
  totalEmployees = 0,
  selectedDepartment,
  onSelectDepartment,
  formatMoney,
}) {
  return (
    <section className="card">
      <div className="section-header">
        <div>
          <h3>Department Breakdown</h3>
          <span>Click any department card to filter the employee directory</span>
        </div>
        {selectedDepartment && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onSelectDepartment('')}
          >
            Clear Filter
          </button>
        )}
      </div>

      {departments.length === 0 ? (
        <div className="empty-state">
          <p>No department data available yet. Add your first employee to see analytics.</p>
        </div>
      ) : (
        <div className="dept-grid">
          {departments.map((dept) => {
            const percentage =
              totalEmployees > 0 ? Math.round((dept.count / totalEmployees) * 100) : 0;
            const isSelected =
              selectedDepartment &&
              selectedDepartment.toLowerCase() === dept.department.toLowerCase();

            return (
              <button
                type="button"
                key={dept.department}
                className={`dept-item ${isSelected ? 'selected' : ''}`}
                onClick={() =>
                  onSelectDepartment(isSelected ? '' : dept.department)
                }
              >
                <div className="dept-top">
                  <span className="dept-name">{dept.department}</span>
                  <span className="dept-count">
                    {dept.count} ({percentage}%)
                  </span>
                </div>
                <div className="dept-bar-track">
                  <div
                    className="dept-bar-fill"
                    style={{ width: `${Math.max(percentage, 6)}%` }}
                  />
                </div>
                <div className="dept-avg">
                  Avg. Salary: {formatMoney(dept.averageSalary)}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
