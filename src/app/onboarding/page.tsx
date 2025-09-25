'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { categories, Category } from '@/lib/types';
import { Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const budgetSchema = z.object({
  category: z.string(),
  limit: z.coerce.number().positive('Limit must be a positive number.'),
});

const formSchema = z.object({
  budgets: z.array(budgetSchema),
});

const defaultBudgets = categories.map(category => ({
  category,
  limit: 0,
}));

export default function OnboardingPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      budgets: defaultBudgets,
    },
  });

  const { fields, remove } = useFieldArray({
    control: form.control,
    name: 'budgets',
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'You must be logged in.',
      });
      return;
    }

    try {
      const budgetsCollectionRef = collection(firestore, 'users', user.uid, 'budgets');
      const promises = values.budgets.map(budget => {
        return addDocumentNonBlocking(budgetsCollectionRef, budget);
      });
      
      await Promise.all(promises);

      toast({
        title: 'Budgets Saved!',
        description: 'Your budget goals have been set.',
      });
      router.push('/');
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not save budgets.',
      });
    }
  }

  if (isUserLoading || !user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Set Your Budget Goals</CardTitle>
          <CardDescription>
            Define your monthly spending limits for each category. You can adjust these later.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-4 max-h-96 overflow-y-auto pr-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="flex items-end gap-2">
                    <FormField
                      control={form.control}
                      name={`budgets.${index}.category`}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormLabel>Category</FormLabel>
                          <FormControl>
                            <Input {...field} readOnly className="bg-muted" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`budgets.${index}.limit`}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormLabel>Limit ($)</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="e.g., 400" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      onClick={() => remove(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <CardFooter className="px-0 pt-6">
                <Button type="submit" className="w-full">
                  Finish Setup
                </Button>
              </CardFooter>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
