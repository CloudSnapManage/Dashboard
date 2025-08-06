'use server';

import { getDailyQuote } from '@/ai/flows/daily-quote';

export async function fetchDailyQuote(topic: string) {
  try {
    const result = await getDailyQuote({ topic });
    return { success: true, data: result };
  } catch (error) {
    console.error('Error fetching daily quote:', error);
    return { success: false, error: 'Failed to fetch quote.' };
  }
}
