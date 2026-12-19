import React from 'react';
import { Users, Wallet, TrendingUp, Building2 } from 'lucide-react';

export default function StatsCards({ stats, formatMoney }) {
  const cards = [
    {
      label: 'Total Employees',
      value: stats?.totalEmployees ?? 0,
      sub: `${stats?.activeEmployees ?? 0} active · ${stats?.onLeaveEmployees ?? 0} on leave`,
      icon: Users,
      tone: 'indigo',
    },
    {
      label: 'Total Payroll',
      value: formatMoney(stats?.totalPayroll ?? 0),
      sub: 'Combined compensation pool',
      icon: Wallet,
      tone: 'emerald',
    },
    {
      label: 'Average Salary',
      value: formatMoney(stats?.averageSalary ?? 0),
      sub: `Highest: ${formatMoney(stats?.highestSalary ?? 0)}`,
      icon: TrendingUp,
      tone: 'amber',
    },
    {
      label: 'Departments',
      value: stats?.totalDepartments ?? 0,
      sub: 'Active organizational units',
      icon: Building2,
      tone: 'sky',
    },
  ];

  return (
    <section className="kpi-grid" aria-label="Organization metrics">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <article className="card kpi-card" key={card.label}>
            <div>
              <div className="kpi-label">{card.label}</div>
              <div className="kpi-value">{card.value}</div>
              <div className="kpi-sub">{card.sub}</div>
            </div>
            <div className={`kpi-icon ${card.tone}`}>
              <Icon size={22} />
            </div>
          </article>
        );
      })}
    </section>
  );
}
