'use client';

import React, { useState, useTransition } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lightbulb, Loader2 } from 'lucide-react';
import type { Expense } from '@/lib/types';
import { generateInsights } from '@/lib/actions';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { useToast } from '@/hooks/use-toast';

export function AIInsights({ expenses }: { expenses: Expense[] }) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [insights, setInsights] = useState<{
    insights: string;
    recommendations: string;
  } | null>(null);

  const handleGenerateInsights = () => {
    startTransition(async () => {
      const result = await generateInsights(expenses);
      if (result.success) {
        setInsights(result.data);
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.error,
        });
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="text-primary" />
          Intelligent Insights
        </CardTitle>
        <CardDescription>
          Get AI-powered recommendations based on your spending.
        </CardDescription>
      </CardHeader>
      <CardContent className="min-h-48">
        {isPending ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : insights ? (
          <div className="space-y-4 animate-in fade-in-50">
            <Alert>
              <AlertTitle className='font-headline'>Spending Summary</AlertTitle>
              <AlertDescription>{insights.insights}</AlertDescription>
            </Alert>
            <Alert variant="default" className="border-accent">
              <AlertTitle className='font-headline text-accent'>Recommendations</AlertTitle>
              <AlertDescription>{insights.recommendations}</AlertDescription>
            </Alert>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <p className="text-muted-foreground">
              Click the button to generate your personalized financial insights.
            </p>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button
          onClick={handleGenerateInsights}
          disabled={isPending}
          className="w-full"
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            'Generate Insights'
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
