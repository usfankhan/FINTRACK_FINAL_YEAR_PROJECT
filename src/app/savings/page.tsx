'use client';
import DashboardLayout from '@/components/dashboard-layout';
import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import type { Expense, Budget } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export default function SavingsPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const expensesQuery = useMemoFirebase(() => {
        if (!user) return null;
        return query(collection(firestore, 'users', user.uid, 'expenses'));
    }, [firestore, user]);

    const budgetsQuery = useMemoFirebase(() => {
        if (!user) return null;
        return collection(firestore, 'users', user.uid, 'budgets');
    }, [firestore, user]);

    const { data: expenses } = useCollection<Expense>(expensesQuery);
    const { data: budgets } = useCollection<Budget>(budgetsQuery);

    const totalSpent = expenses?.reduce((sum, expense) => sum + expense.amount, 0) || 0;
    const totalBudget = budgets?.reduce((sum, budget) => sum + budget.limit, 0) || 0;
    const totalSavings = totalBudget - totalSpent;

    const savingsPercentage = totalBudget > 0 ? (totalSavings / totalBudget) * 100 : 0;

  return (
    <DashboardLayout>
      <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Savings</h1>
                <p className="text-muted-foreground">Track your savings progress.</p>
            </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
                <CardHeader>
                    <CardTitle>Total Savings</CardTitle>
                    <CardDescription>Amount saved from your budget this month.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-4xl font-bold text-green-600">
                        ${totalSavings.toFixed(2)}
                    </div>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Total Budget</CardTitle>
                     <CardDescription>Your total budget for all categories.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-4xl font-bold">
                        ${totalBudget.toFixed(2)}
                    </div>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Total Spent</CardTitle>
                     <CardDescription>Your total spending across all categories.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-4xl font-bold text-red-600">
                        ${totalSpent.toFixed(2)}
                    </div>
                </CardContent>
            </Card>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Savings Progress</CardTitle>
                <CardDescription>
                    You have saved {savingsPercentage.toFixed(0)}% of your budgeted amount.
                </CardDescription>
            </CardHeader>
            <CardContent>
                 <Progress value={savingsPercentage} className="h-4" />
            </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
