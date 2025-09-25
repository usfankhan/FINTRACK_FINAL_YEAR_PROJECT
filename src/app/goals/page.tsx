'use client';
import DashboardLayout from '@/components/dashboard-layout';

export default function GoalsPage() {
  return (
    <DashboardLayout>
      <div className="flex-1 space-y-4 p-8 pt-6">
        <h1 className="text-3xl font-bold tracking-tight">Goals</h1>
        <p>Manage your financial goals here.</p>
      </div>
    </DashboardLayout>
  );
}
