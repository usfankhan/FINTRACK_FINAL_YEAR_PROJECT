import { Timestamp } from "firebase/firestore";

export const categories = [
  'Groceries',
  'Dining',
  'Transport',
  'Entertainment',
  'Utilities',
  'Shopping',
  'Other',
] as const;

export type Category = (typeof categories)[number];

export type Expense = {
  id: string;
  amount: number;
  category: Category;
  description: string;
  date: Timestamp;
};

export type Budget = {
  id: string;
  category: Category;
  limit: number;
};
