'use client';

import { useUser, useCollection, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';
import DashboardLayout from '@/components/dashboard-layout';
import { OverviewCards } from '@/components/dashboard/overview-cards';
import { SpendingChart } from '@/components/dashboard/spending-chart';
import { BudgetGoals } from '@/components/dashboard/budget-goals';
import { RecentExpenses } from '@/components/dashboard/recent-expenses';
import { AIInsights } from '@/components/dashboard/ai-insights';
import { AddExpenseSheet } from '@/components/add-expense-sheet';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const expensesQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'expenses'),
      orderBy('date', 'desc')
    );
  }, [firestore, user]);

  const recentExpensesQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
        collection(firestore, 'users', user.uid, 'expenses'),
        orderBy('date', 'desc'),
        limit(5)
    );
  }, [firestore, user]);

  const budgetsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'users', user.uid, 'budgets');
  }, [firestore, user]);

  const { data: expenses, isLoading: expensesLoading } = useCollection(expensesQuery);
  const { data: recentExpenses, isLoading: recentExpensesLoading } = useCollection(recentExpensesQuery);
  const { data: budgets, isLoading: budgetsLoading } = useCollection(budgetsQuery);
  
  const totalSpent = expenses?.reduce((sum, expense) => sum + expense.amount, 0) || 0;
  const totalBudget = budgets?.reduce((sum, budget) => sum + budget.limit, 0) || 0;
  const moneySaved = totalBudget - totalSpent;

  if (isUserLoading || !user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Loading...</p>
      </div>
    );
  }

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

        {budgetsLoading || expensesLoading ? (
          <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
        ) : (
          <OverviewCards data={{ totalBudget, totalSpent, moneySaved, transactionCount: expenses?.length || 0 }} />
        )}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          {expensesLoading ? (
            <CardSkeleton className="lg:col-span-4 h-96" />
          ) : (
            <SpendingChart expenses={expenses || []} totalSpent={totalSpent} />
          )}
          {budgetsLoading || expensesLoading ? (
            <CardSkeleton className="lg:col-span-3 h-96" />
          ) : (
            <BudgetGoals budgets={budgets || []} expenses={expenses || []} />
          )}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {recentExpensesLoading ? (
            <CardSkeleton className="h-80" />
          ) : (
            <RecentExpenses expenses={recentExpenses || []} />
          )}
          <AIInsights expenses={expenses || []} />
        </div>
      </div>
    </DashboardLayout>
  );
}

const CardSkeleton = ({ className }: { className?: string }) => (
  <Skeleton className={className} />
);
