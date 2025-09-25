'use client';
import { useMemo } from 'react';
import DashboardLayout from '@/components/dashboard-layout';
import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import type { Expense } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Trash2, Download } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { AddExpenseSheet } from '@/components/add-expense-sheet';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import jsPDF from 'jspdf';
import 'jspdf-autotable';


export default function ExpensesPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const expensesQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'expenses'),
      orderBy('date', 'desc')
    );
  }, [firestore, user]);

  const { data: expenses, isLoading: expensesLoading } = useCollection<Expense>(expensesQuery);

  const handleDelete = (expenseId: string) => {
    if (!user) return;
    const expenseDocRef = doc(firestore, 'users', user.uid, 'expenses', expenseId);
    deleteDocumentNonBlocking(expenseDocRef);
    toast({
      title: 'Expense Deleted',
      description: 'The expense has been removed.',
    });
  };
  
  const formatDate = (date: any) => {
    if (date && typeof date.toDate === 'function') {
      return format(date.toDate(), 'MMM dd, yyyy');
    }
    return 'Invalid Date';
  }

  const handleDownloadPdf = () => {
    if (!expenses || expenses.length === 0) {
        toast({
            variant: 'destructive',
            title: 'No Expenses',
            description: 'There are no expenses to download.',
        });
        return;
    }

    const doc = new jsPDF();
    doc.text("All Expenses", 14, 16);

    const tableColumn = ["Description", "Category", "Date", "Amount (₹)"];
    const tableRows: any[] = [];

    expenses.forEach(expense => {
        const expenseData = [
            expense.description,
            expense.category,
            formatDate(expense.date),
            expense.amount.toFixed(2)
        ];
        tableRows.push(expenseData);
    });

    (doc as any).autoTable({
        head: [tableColumn],
        body: tableRows,
        startY: 20,
    });

    doc.save("expenses.pdf");
    toast({
        title: 'Download Started',
        description: 'Your expenses PDF is being generated.',
    });
  };

  return (
    <DashboardLayout>
      <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Expenses</h1>
                <p className="text-muted-foreground">View and manage all your transactions.</p>
            </div>
            <div className='flex gap-2'>
              <Button variant="outline" onClick={handleDownloadPdf}>
                <Download className="mr-2 h-4 w-4" /> Download PDF
              </Button>
              <AddExpenseSheet />
            </div>
        </div>
        
        <Card>
            <CardHeader>
                <CardTitle>All Expenses</CardTitle>
                <CardDescription>A complete record of your spending.</CardDescription>
            </CardHeader>
            <CardContent>
                {expensesLoading ? (
                    <div className="space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                ) : (
                <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {expenses?.map(expense => (
                        <TableRow key={expense.id}>
                            <TableCell>
                            <div className="font-medium">{expense.description}</div>
                            </TableCell>
                            <TableCell>
                            <Badge variant="outline">{expense.category}</Badge>
                            </TableCell>
                            <TableCell>
                            {formatDate(expense.date)}
                            </TableCell>
                            <TableCell className="text-right">
                            ₹{expense.amount.toFixed(2)}
                            </TableCell>
                             <TableCell className="text-right">
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="icon">
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        This action cannot be undone. This will permanently delete your
                                        expense record.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleDelete(expense.id)}>
                                        Delete
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                            </TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                </Table>
                )}
                 {!expensesLoading && expenses?.length === 0 && (
                    <div className="text-center py-10 text-muted-foreground">
                        You have not logged any expenses yet.
                    </div>
                )}
            </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
