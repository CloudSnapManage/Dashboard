'use server';

/**
 * @fileOverview A daily quote AI agent.
 *
 * - getDailyQuote - A function that handles the daily quote process.
 * - GetDailyQuoteInput - The input type for the getDailyQuote function.
 * - GetDailyQuoteOutput - The return type for the getDailyQuote function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetDailyQuoteInputSchema = z.object({
  topic: z
    .string()
    .describe('The topic of the quote. If empty, return a general quote.'),
});
export type GetDailyQuoteInput = z.infer<typeof GetDailyQuoteInputSchema>;

const GetDailyQuoteOutputSchema = z.object({
  quote: z.string().describe('The quote of the day.'),
  author: z.string().describe('The author of the quote.'),
});
export type GetDailyQuoteOutput = z.infer<typeof GetDailyQuoteOutputSchema>;

export async function getDailyQuote(input: GetDailyQuoteInput): Promise<GetDailyQuoteOutput> {
  return getDailyQuoteFlow(input);
}

const getDailyQuotePrompt = ai.definePrompt({
  name: 'getDailyQuotePrompt',
  input: {schema: GetDailyQuoteInputSchema},
  output: {schema: GetDailyQuoteOutputSchema},
  prompt: `You are an expert quote generator. You will generate a quote based on the topic.

  Topic: {{{topic}}}
  Quote:`, // Removed author since it should be determined by the model
});

const getDailyQuoteFlow = ai.defineFlow(
  {
    name: 'getDailyQuoteFlow',
    inputSchema: GetDailyQuoteInputSchema,
    outputSchema: GetDailyQuoteOutputSchema,
  },
  async input => {
    const {output} = await getDailyQuotePrompt(input);
    return output!;
  }
);
