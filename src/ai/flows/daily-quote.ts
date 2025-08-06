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
  prompt: `You are an expert quote generator. Generate a quote based on the provided topic.

If the topic is empty or too generic, provide a general inspirational quote.

Your response must be in a valid JSON format.

Topic: {{{topic}}}
`,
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
