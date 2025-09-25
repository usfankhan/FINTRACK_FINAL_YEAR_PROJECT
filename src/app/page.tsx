import {
  getBudgets,
  getExpenses,
  getOverviewData,
} from '@/lib/data';
import DashboardLayout from '@/components/dashboard-layout';
import { OverviewCards } from '@/components/dashboard/overview-cards';
import { SpendingChart } from '@/components/dashboard/spending-chart';
import { BudgetGoals } from '@/components/dashboard/budget-goals';
import { RecentExpenses } from '@/components/dashboard/recent-expenses';
import { AIInsights } from '@/components/dashboard/ai-insights';
import { AddExpenseSheet } from '@/components/add-expense-sheet';

export default async function Home() {
  const overviewData = await getOverviewData();
  const expenses = await getExpenses();
  const budgets = await getBudgets();

  const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <DashboardLayout>
      <div className="flex-1 space-y-4 p-4 sm:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h1 className="text-3xl font-bold tracking-tight font-headline">
            Dashboard
          </h1>
          <div className="flex items-center space-x-2">
            <AddExpenseSheet />
          </div>
        </div>

        <OverviewCards data={overviewData} />

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <SpendingChart expenses={expenses} totalSpent={totalSpent} />
          <BudgetGoals budgets={budgets} expenses={expenses} />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <RecentExpenses expenses={expenses.slice(0, 5)} />
          <AIInsights expenses={expenses} />
        </div>
      </div>
    </DashboardLayout>
  );
}
