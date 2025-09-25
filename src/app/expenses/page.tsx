'use client';
import DashboardLayout from '@/components/dashboard-layout';

export default function ExpensesPage() {
  return (
    <DashboardLayout>
      <div className="flex-1 space-y-4 p-8 pt-6">
        <h1 className="text-3xl font-bold tracking-tight">Expenses</h1>
        <p>Manage your expenses here.</p>
      </div>
    </DashboardLayout>
  );
}
