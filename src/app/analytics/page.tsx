'use client';
import DashboardLayout from '@/components/dashboard-layout';

export default function AnalyticsPage() {
  return (
    <DashboardLayout>
      <div className="flex-1 space-y-4 p-8 pt-6">
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p>View your spending analytics here.</p>
      </div>
    </DashboardLayout>
  );
}
