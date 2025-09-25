'use client';

import * as React from 'react';
import { Pie, PieChart, ResponsiveContainer, Cell, Tooltip } from 'recharts';
import type { Expense } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
  'hsl(262, 52%, 51%)',
  'hsl(336, 82%, 51%)',
];

export function SpendingChart({
  expenses,
  totalSpent,
}: {
  expenses: Expense[];
  totalSpent: number;
}) {
  const [timeRange, setTimeRange] = React.useState('30d');
  const [activeCategory, setActiveCategory] = React.useState<string | null>(
    null
  );

  const chartData = React.useMemo(() => {
    const categoryTotals: { [key: string]: number } = {};
    expenses.forEach(expense => {
      if (!categoryTotals[expense.category]) {
        categoryTotals[expense.category] = 0;
      }
      categoryTotals[expense.category] += expense.amount;
    });

    return Object.entries(categoryTotals)
      .map(([name, value]) => ({
        name,
        value,
        fill: COLORS[Object.keys(categoryTotals).indexOf(name) % COLORS.length],
      }))
      .sort((a, b) => b.value - a.value);
  }, [expenses]);

  const activeCategoryData = chartData.find(d => d.name === activeCategory);
  const displayData = activeCategoryData ?? {
    name: 'Total Spending',
    value: totalSpent,
  };

  const chartConfig = {
    amount: {
      label: 'Amount',
    },
    ...chartData.reduce((acc, cur) => {
      acc[cur.name] = { label: cur.name };
      return acc;
    }, {} as ChartConfig),
  } satisfies ChartConfig;

  return (
    <Card className="lg:col-span-4">
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle>Spending Breakdown</CardTitle>
          <CardDescription>
            A look at your spending by category.
          </CardDescription>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Select range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="30d">Last 30 days</SelectItem>
            <SelectItem value="90d">Last 90 days</SelectItem>
            <SelectItem value="1y">Last Year</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <ChartContainer config={chartConfig} className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  innerRadius={70}
                  strokeWidth={2}
                  onMouseOver={(_, index) =>
                    setActiveCategory(chartData[index].name)
                  }
                  onMouseOut={() => setActiveCategory(null)}
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.fill}
                      className={cn(
                        'transition-opacity',
                        activeCategory && activeCategory !== entry.name
                          ? 'opacity-30'
                          : 'opacity-100'
                      )}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
              <div className="text-xs text-muted-foreground">
                {activeCategory ? activeCategory : 'Total Spent'}
              </div>
              <div className="text-2xl font-bold">
                {new Intl.NumberFormat('en-IN', {
                  style: 'currency',
                  currency: 'INR',
                }).format(
                  activeCategory
                    ? chartData.find(d => d.name === activeCategory)?.value || 0
                    : totalSpent
                )}
              </div>
            </div>
          </ChartContainer>

          <div className="flex flex-col gap-2 text-sm">
            {chartData.map(entry => (
              <div
                key={entry.name}
                onMouseOver={() => setActiveCategory(entry.name)}
                onMouseOut={() => setActiveCategory(null)}
                className={cn(
                  'flex items-center justify-between p-2 rounded-md transition-colors',
                  activeCategory === entry.name && 'bg-muted'
                )}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: entry.fill }}
                  ></span>
                  <span>{entry.name}</span>
                </div>
                <div className="font-medium">
                  {new Intl.NumberFormat('en-IN', {
                    style: 'currency',
                    currency: 'INR',
                  }).format(entry.value)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
