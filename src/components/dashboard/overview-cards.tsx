import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, PiggyBank, CreditCard, Wallet } from 'lucide-react';

type OverviewData = {
  totalBudget: number;
  totalSpent: number;
  moneySaved: number;
  transactionCount: number;
};

export function OverviewCards({ data }: { data: OverviewData }) {
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);

  const cardData = [
    {
      title: 'Total Budget',
      value: formatCurrency(data.totalBudget),
      icon: Wallet,
      description: 'Your budget for this month',
    },
    {
      title: 'Total Spent',
      value: formatCurrency(data.totalSpent),
      icon: CreditCard,
      description: 'Total expenses this month',
    },
    {
      title: 'Money Saved',
      value: formatCurrency(data.moneySaved),
      icon: PiggyBank,
      description: 'Remaining from your budget',
    },
    {
      title: 'Spending transactions',
      value: `+${data.transactionCount}`,
      icon: DollarSign,
      description: 'Number of transactions this month',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
      {cardData.map((card, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            <card.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
            <p className="text-xs text-muted-foreground">{card.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
