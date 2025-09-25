'use client';
import { useState }from 'react';
import DashboardLayout from '@/components/dashboard-layout';
import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, updateDoc } from 'firebase/firestore';
import type { Budget, Category } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { ShoppingBasket, Utensils, Train, Ticket, Lightbulb, ShoppingBag, MoreHorizontal, LucideIcon, Pencil } from 'lucide-react';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';


const categoryIcons: Record<Category, LucideIcon> = {
  Groceries: ShoppingBasket,
  Dining: Utensils,
  Transport: Train,
  Entertainment: Ticket,
  Utilities: Lightbulb,
  Shopping: ShoppingBag,
  Other: MoreHorizontal,
};

export default function BudgetsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const budgetsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'users', user.uid, 'budgets');
  }, [firestore, user]);

  const { data: budgets, isLoading: budgetsLoading } = useCollection<Budget>(budgetsQuery);
  
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [newLimit, setNewLimit] = useState<number>(0);

  const handleEditClick = (budget: Budget) => {
    setEditingBudget(budget);
    setNewLimit(budget.limit);
  };

  const handleSave = () => {
    if (!editingBudget || !user) return;

    const budgetDocRef = doc(firestore, 'users', user.uid, 'budgets', editingBudget.id);
    
    updateDocumentNonBlocking(budgetDocRef, { limit: newLimit });

    toast({
      title: 'Budget Updated',
      description: `Your budget for ${editingBudget.category} has been set to ₹${newLimit}.`,
    });
    setEditingBudget(null);
  };

  return (
    <DashboardLayout>
      <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Budgets</h1>
                <p className="text-muted-foreground">Manage your monthly spending limits for each category.</p>
            </div>
        </div>
        
        {budgetsLoading ? (
             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Skeleton className="h-40" />
                <Skeleton className="h-40" />
                <Skeleton className="h-40" />
             </div>
        ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {budgets?.map((budget) => {
                const Icon = categoryIcons[budget.category] || MoreHorizontal;
                return (
                <Card key={budget.id}>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <div className="flex items-center gap-2">
                            <Icon className="h-6 w-6 text-muted-foreground" />
                            <CardTitle className="text-lg">{budget.category}</CardTitle>
                        </div>
                        <Dialog onOpenChange={(isOpen) => !isOpen && setEditingBudget(null)}>
                            <DialogTrigger asChild>
                                <Button variant="ghost" size="icon" onClick={() => handleEditClick(budget)}>
                                    <Pencil className="h-4 w-4" />
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Edit Budget for {editingBudget?.category}</DialogTitle>
                                    <DialogDescription>
                                        Set a new monthly spending limit for this category.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="limit" className="text-right">
                                            Limit (₹)
                                        </Label>
                                        <Input
                                            id="limit"
                                            type="number"
                                            value={newLimit}
                                            onChange={(e) => setNewLimit(Number(e.target.value))}
                                            className="col-span-3"
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <DialogClose asChild>
                                        <Button type="button" variant="outline">Cancel</Button>
                                    </DialogClose>
                                    <DialogClose asChild>
                                        <Button onClick={handleSave}>Save changes</Button>
                                    </DialogClose>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">₹{budget.limit.toFixed(2)}</div>
                        <p className="text-xs text-muted-foreground">Monthly Limit</p>
                    </CardContent>
                </Card>
                );
            })}
            </div>
        )}
      </div>
    </DashboardLayout>
  );
}
