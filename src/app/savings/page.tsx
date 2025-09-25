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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


function InvestmentComparison({ onDataFetched }: { onDataFetched: (data: InvestmentDataOutput | null) => void }) {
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
                onDataFetched(result);
                setLastFetchedTicker(searchTicker.toUpperCase());
            } catch (e) {
                console.error(e);
                setError('Could not fetch live investment data. Please try again.');
                onDataFetched(null);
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
          return: `≈ ${data.stock.estimatedAnnualReturn.toFixed(2)}% (est. 1Y)`,
          pros: data.stock.pros,
          cons: data.stock.cons
        },
        {
          name: data.gold.name,
          value: `₹${data.gold.price.toFixed(2)}`,
          return: `≈ ${data.gold.estimatedAnnualReturn.toFixed(2)}% (avg. 1Y)`,
          pros: data.gold.pros,
          cons: data.gold.cons
        },
        {
          name: data.savings.name,
          value: `≈ ${data.savings.rate.toFixed(2)}% (per year)`,
          return: `≈ ${data.savings.rate.toFixed(2)}% (per year)`,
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
                    <Skeleton className="h-52" />
                    <Skeleton className="h-52" />
                    <Skeleton className="h-52" />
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
                        <p className="text-primary font-bold text-lg mb-1">
                            {item.value}
                        </p>
                         <p className="text-green-600 font-semibold text-md mb-3">
                            {item.return}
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

function ReturnOnInvestmentCalculator({ investmentData }: { investmentData: InvestmentDataOutput | null }) {
    const [principal, setPrincipal] = useState(10000);
    const [years, setYears] = useState(5);
    const [strategy, setStrategy] = useState('savings');
    
    const getRate = () => {
        if (!investmentData) return 0;
        switch (strategy) {
            case 'stock':
                return investmentData.stock.estimatedAnnualReturn;
            case 'gold':
                return investmentData.gold.estimatedAnnualReturn;
            case 'savings':
            default:
                return investmentData.savings.rate;
        }
    };

    const rate = getRate();
    
    const calculateReturn = () => {
        // Compound Interest Calculation: A = P(1 + r/n)^(nt)
        // Assuming n=1 (compounded annually)
        const futureValue = principal * Math.pow((1 + rate / 100), years);
        return futureValue;
    };

    const totalReturn = calculateReturn();
    const interestEarned = totalReturn - principal;

    return (
        <Card className="mt-6">
            <CardHeader>
                <CardTitle>Return on Investment Calculator</CardTitle>
                <CardDescription>
                    Estimate the future value of your investment based on the selected strategy.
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
                        <Label htmlFor="strategy">Investment Strategy</Label>
                         <Select onValueChange={setStrategy} defaultValue={strategy} disabled={!investmentData}>
                            <SelectTrigger id="strategy">
                                <SelectValue placeholder="Select strategy" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="savings">Savings Account</SelectItem>
                                <SelectItem value="gold">Gold Investment</SelectItem>
                                <SelectItem value="stock">Stock</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="mt-6 pt-6 border-t">
                    <div className='flex justify-between items-center'>
                        <h3 className="text-lg font-semibold">Projected Returns</h3>
                        <p className="text-sm text-muted-foreground">Using a rate of <span className="font-bold text-primary">{rate.toFixed(2)}%</span> annually</p>
                    </div>
                    <div className="flex justify-between items-center mt-2">
                        <p className="text-muted-foreground">Future Value ({years} years):</p>
                        <p className="text-2xl font-bold text-primary">₹{totalReturn.toFixed(2)}</p>
                    </div>
                     <div className="flex justify-between items-center mt-1">
                        <p className="text-muted-foreground">Total Interest Earned:</p>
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
    const [investmentData, setInvestmentData] = useState<InvestmentDataOutput | null>(null);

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
                        ₹{totalSavings.toFixed(2)}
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
                        ₹{totalBudget.toFixed(2)}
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
                        ₹{totalSpent.toFixed(2)}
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
        
        <ReturnOnInvestmentCalculator investmentData={investmentData} />

        <InvestmentComparison onDataFetched={setInvestmentData} />

      </div>
    </DashboardLayout>
  );
}
