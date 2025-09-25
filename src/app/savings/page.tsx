'use client';
import DashboardLayout from '@/components/dashboard-layout';
import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import type { Expense, Budget } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useEffect, useState, useTransition } from 'react';
import { getInvestmentData, type InvestmentDataOutput } from '@/ai/flows/investment-data-flow';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { RefreshCw, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function InvestmentComparison() {
    const [data, setData] = useState<InvestmentDataOutput | null>(null);
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);
    const [ticker, setTicker] = useState('WAAREEENER');
    const [lastFetchedTicker, setLastFetchedTicker] = useState('WAAREEENER');

    const fetchInvestmentData = (searchTicker: string) => {
        setError(null);
        startTransition(async () => {
            try {
                const result = await getInvestmentData({ ticker: searchTicker });
                setData(result);
                setLastFetchedTicker(searchTicker.toUpperCase());
            } catch (e) {
                console.error(e);
                setError('Could not fetch live investment data. Please try again.');
            }
        });
    };

    useEffect(() => {
        fetchInvestmentData('WAAREEENER');
    }, []);

    const handleSearch = () => {
      fetchInvestmentData(ticker);
    }
    
    const handleRefresh = () => {
        fetchInvestmentData(lastFetchedTicker);
    }

    const investmentItems = data ? [
        {
          name: data.stock.name,
          value: `₹${data.stock.price.toFixed(2)}`,
          pros: data.stock.pros,
          cons: data.stock.cons
        },
        {
          name: data.gold.name,
          value: `₹${data.gold.price.toFixed(2)}`,
          pros: data.gold.pros,
          cons: data.gold.cons
        },
        {
          name: data.savings.name,
          value: `≈ ${data.savings.rate.toFixed(2)}% (per year)`,
          pros: data.savings.pros,
          cons: data.savings.cons
        }
      ] : [];

    return (
        <div className="pt-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-4">
                <h2 className="text-2xl font-bold tracking-tight">
                    💰 Investment Strategy Comparison
                </h2>
                <div className="flex gap-2 w-full sm:w-auto">
                    <Input 
                      placeholder="Enter Stock Ticker..." 
                      value={ticker}
                      onChange={(e) => setTicker(e.target.value)}
                      className="w-full sm:w-40"
                      onKeyUp={(e) => e.key === 'Enter' && handleSearch()}
                    />
                    <Button variant="outline" size="icon" onClick={handleSearch} disabled={isPending}>
                        <Search className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isPending}>
                        <RefreshCw className={`mr-2 h-4 w-4 ${isPending ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                </div>
            </div>
             {isPending && !data && (
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
                    <Skeleton className="h-48" />
                    <Skeleton className="h-48" />
                    <Skeleton className="h-48" />
                 </div>
            )}
            {error && <p className="text-destructive">{error}</p>}
            {data && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
                {investmentItems.map((item, index) => (
                  <Card key={index} className="hover:shadow-lg transition">
                    <CardHeader>
                        <CardTitle className="text-xl">{item.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-primary font-bold text-lg mb-3">
                            {item.value}
                        </p>
                        <div className="space-y-2">
                            <p className="text-muted-foreground text-sm">
                                <strong>✅ Pros:</strong> {item.pros}
                            </p>
                            <p className="text-muted-foreground text-sm">
                                <strong>⚠️ Cons:</strong> {item.cons}
                            </p>
                        </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          <footer className="mt-6 text-center text-muted-foreground text-sm">
            <p>📊 Live data provided by AI Assistant</p>
          </footer>
        </div>
    );
}

function ReturnOnSavingsCalculator() {
    const [principal, setPrincipal] = useState(10000);
    const [years, setYears] = useState(5);
    const [rate] = useState(3.0); // Assuming average rate from API
    
    const calculateReturn = () => {
        // Simple Interest Calculation: A = P(1 + rt)
        const futureValue = principal * (1 + (rate / 100) * years);
        return futureValue;
    };

    const totalReturn = calculateReturn();
    const interestEarned = totalReturn - principal;

    return (
        <Card className="mt-6">
            <CardHeader>
                <CardTitle>Return on Savings Calculator</CardTitle>
                <CardDescription>
                    Estimate the future value of your savings based on a simple interest model.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                    <div className="space-y-2">
                        <Label htmlFor="principal">Initial Investment (₹)</Label>
                        <Input 
                            id="principal" 
                            type="number" 
                            value={principal} 
                            onChange={(e) => setPrincipal(Number(e.target.value))} 
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="years">Investment Period (Years)</Label>
                        <Input 
                            id="years" 
                            type="number" 
                            value={years} 
                            onChange={(e) => setYears(Number(e.target.value))} 
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Annual Interest Rate</Label>
                        <p className="text-lg font-semibold">{rate.toFixed(2)}%</p>
                    </div>
                </div>
                <div className="mt-6 pt-6 border-t">
                    <h3 className="text-lg font-semibold">Projected Returns</h3>
                    <div className="flex justify-between items-center mt-2">
                        <p className="text-muted-foreground">Future Value:</p>
                        <p className="text-2xl font-bold text-primary">₹{totalReturn.toFixed(2)}</p>
                    </div>
                     <div className="flex justify-between items-center mt-1">
                        <p className="text-muted-foreground">Interest Earned:</p>
                        <p className="text-lg font-semibold text-green-600">₹{interestEarned.toFixed(2)}</p>
                    </div>
                </div>
            </CardContent>
        </Card>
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
                <p className="text-muted-foreground">Track your savings progress and explore investments.</p>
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
        
        <ReturnOnSavingsCalculator />

        <InvestmentComparison />

      </div>
    </DashboardLayout>
  );
}
