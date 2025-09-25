'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import type { Budget, Category, Expense } from '@/lib/types';
import {
  ShoppingBasket,
  Utensils,
  Train,
  Ticket,
  Lightbulb,
  ShoppingBag,
  MoreHorizontal,
  LucideIcon,
} from 'lucide-react';
import React from 'react';

const categoryIcons: Record<Category, LucideIcon> = {
  Groceries: ShoppingBasket,
  Dining: Utensils,
  Transport: Train,
  Entertainment: Ticket,
  Utilities: Lightbulb,
  Shopping: ShoppingBag,
  Other: MoreHorizontal,
};

export function BudgetGoals({
  budgets,
  expenses,
}: {
  budgets: Budget[];
  expenses: Expense[];
}) {
  const categorySpending = React.useMemo(() => {
    return expenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {} as Record<Category, number>);
  }, [expenses]);

  return (
    <Card className="lg:col-span-3">
      <CardHeader>
        <CardTitle>Budget Goals</CardTitle>
        <CardDescription>
          Your monthly spending goals for each category.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {budgets.map(budget => {
            const spent = categorySpending[budget.category] || 0;
            const progress = Math.min((spent / budget.limit) * 100, 100);
            const isOverBudget = spent > budget.limit;
            const Icon = categoryIcons[budget.category];

            return (
              <div key={budget.category}>
                <div className="flex justify-between items-center mb-1">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">
                      {budget.category}
                    </span>
                  </div>
                  <div className="text-sm">
                    <span
                      className={cn(
                        'font-semibold',
                        isOverBudget ? 'text-destructive' : 'text-foreground'
                      )}
                    >
                      ${spent.toFixed(2)}
                    </span>
                    <span className="text-muted-foreground">
                      {' '}
                      / ${budget.limit.toFixed(2)}
                    </span>
                  </div>
                </div>
                <Progress
                  value={progress}
                  className={cn(
                    isOverBudget &&
                      '[&>div]:bg-destructive'
                  )}
                />
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
