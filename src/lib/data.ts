import type { Budget, Expense } from './types';

const expenses: Expense[] = [
  { id: '1', amount: 60.25, category: 'Groceries', description: 'Weekly groceries', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
  { id: '2', amount: 25.50, category: 'Dining', description: 'Lunch with colleagues', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
  { id: '3', amount: 45.00, category: 'Transport', description: 'Monthly metro pass', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
  { id: '4', amount: 150.00, category: 'Shopping', description: 'New shoes', date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString() },
  { id: '5', amount: 75.80, category: 'Utilities', description: 'Electricity bill', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
  { id: '6', amount: 30.00, category: 'Entertainment', description: 'Movie tickets', date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString() },
  { id: '7', amount: 120.45, category: 'Groceries', description: 'Stock up pantry', date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString() },
  { id: '8', amount: 42.10, category: 'Dining', description: 'Dinner date', date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
  { id: '9', amount: 22.00, category: 'Transport', description: 'Ride share', date: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000).toISOString() },
  { id: '10', amount: 200.00, category: 'Other', description: 'Concert tickets', date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString() },
];

const budgets: Budget[] = [
  { category: 'Groceries', limit: 400 },
  { category: 'Dining', limit: 150 },
  { category: 'Transport', limit: 100 },
  { category: 'Entertainment', limit: 80 },
  { category: 'Utilities', limit: 120 },
  { category: 'Shopping', limit: 250 },
  { category: 'Other', limit: 100 },
];

export async function getExpenses(): Promise<Expense[]> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 100));
  return expenses;
}

export async function getBudgets(): Promise<Budget[]> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 100));
  return budgets;
}

export async function getOverviewData() {
    const totalBudget = budgets.reduce((sum, budget) => sum + budget.limit, 0);
    const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const moneySaved = totalBudget - totalSpent;

    return { totalBudget, totalSpent, moneySaved };
}
