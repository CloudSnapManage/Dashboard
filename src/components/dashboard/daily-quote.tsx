
'use client';

import { useEffect, useState, useTransition, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { fetchDailyQuote } from '@/app/actions';
import { RefreshCw, Quote as QuoteIcon } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

type Quote = {
  quote: string;
  author: string;
};

export function DailyQuote() {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [isPending, startTransition] = useTransition();

  const getOfflineQuote = useCallback(async () => {
    try {
      const response = await fetch('/quotes_offline.json');
      if (!response.ok) {
        throw new Error('Offline quotes not available');
      }
      const quotes: Quote[] = await response.json();
      const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
      setQuote(randomQuote);
    } catch (error) {
      console.error("Failed to load offline quote:", error);
      // Final fallback in case public/quotes_offline.json is missing or invalid
      setQuote({ quote: 'The best way to predict the future is to create it.', author: 'Peter Drucker' });
    }
  }, []);

  const handleFetchQuote = useCallback(() => {
    startTransition(async () => {
      const result = await fetchDailyQuote('inspiration');
      if (result.success && result.data) {
        setQuote(result.data);
      } else {
        console.error("Failed to fetch daily quote, using offline fallback.", result.error);
        await getOfflineQuote();
      }
    });
  }, [getOfflineQuote]);

  useEffect(() => {
    handleFetchQuote();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Daily Quote</CardTitle>
        <QuoteIcon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="flex-grow flex flex-col justify-between">
        {quote && !isPending ? (
          <div className="flex-grow flex flex-col justify-center">
            <blockquote className="text-lg font-semibold leading-snug">
              “{quote.quote}”
            </blockquote>
            <cite className="text-right text-sm text-muted-foreground mt-4 block">
              — {quote.author}
            </cite>
          </div>
        ) : (
          <div className="flex-grow flex flex-col justify-center space-y-3">
            <Skeleton className="h-5 w-5/6" />
            <Skeleton className="h-5 w-4/6" />
            <div className="flex justify-end pt-4">
              <Skeleton className="h-4 w-1/3" />
            </div>
          </div>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={handleFetchQuote}
          disabled={isPending}
          className="w-full mt-4"
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${isPending ? 'animate-spin' : ''}`} />
          New Quote
        </Button>
      </CardContent>
    </Card>
  );
}

    