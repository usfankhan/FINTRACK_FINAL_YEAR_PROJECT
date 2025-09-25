'use client';
import DashboardLayout from '@/components/dashboard-layout';
import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import type { Expense, Budget } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useState } from 'react';


function InvestmentComparison() {
    const [data] = useState([
        {
          name: "WAAREEENER Stock (NSE)",
          return: "≈ 25% (est. 1Y)",
          pros: "High growth potential, strong fundamentals",
          cons: "Volatile, risky, depends on market"
        },
        {
          name: "Gold Investment",
          return: "≈ 9-10% (avg 1Y)",
          pros: "Safe-haven asset, hedge against inflation",
          cons: "Moderate growth, storage/ETF charges"
        },
        {
          name: "Savings Account",
          return: "≈ 2.5-3% (per year)",
          pros: "Very safe, highly liquid",
          cons: "Low returns, inflation eats value"
        }
      ]);

    return (
        <div className="pt-8">
            <h2 className="text-2xl font-bold tracking-tight mb-4">
                💰 Investment Strategy Comparison
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
            {data.map((item, index) => (
              <Card key={index} className="hover:shadow-lg transition">
                <CardHeader>
                    <CardTitle className="text-xl">{item.name}</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-green-600 font-bold text-lg mb-3">
                        Return: {item.return}
                    </p>
                    <div className="space-y-2">
                        <p className="text-muted-foreground">
                            <strong>✅ Pros:</strong> {item.pros}
                        </p>
                        <p className="text-muted-foreground">
                            <strong>⚠️ Cons:</strong> {item.cons}
                        </p>
                    </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <footer className="mt-6 text-center text-muted-foreground text-sm">
            <p>📊 Data sources: Google Finance, Gold Price Index, RBI Bank Rates</p>
          </footer>
        </div>
    );
}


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

        <InvestmentComparison />

      </div>
    </DashboardLayout>
  );
}
