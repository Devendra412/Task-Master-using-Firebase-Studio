'use server';

/**
 * @fileOverview A motivational quotes AI agent for task completion and rival AI progress.
 *
 * - getMotivationalQuote - A function that returns a motivational quote.
 * - MotivationalQuoteInput - The input type for the getMotivationalQuote function.
 * - MotivationalQuoteOutput - The return type for the getMotivationalQuote function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MotivationalQuoteInputSchema = z.object({
  taskCompleted: z
    .boolean()
    .describe('Whether a task was completed by the user.'),
  rivalAiPoints: z
    .number()
    .describe('The number of points the Rival AI has.'),
});
export type MotivationalQuoteInput = z.infer<typeof MotivationalQuoteInputSchema>;

const MotivationalQuoteOutputSchema = z.object({
  quote: z.string().describe('A motivational quote.'),
});
export type MotivationalQuoteOutput = z.infer<typeof MotivationalQuoteOutputSchema>;

export async function getMotivationalQuote(input: MotivationalQuoteInput): Promise<MotivationalQuoteOutput> {
  return motivationalQuoteFlow(input);
}

const prompt = ai.definePrompt({
  name: 'motivationalQuotePrompt',
  input: {schema: MotivationalQuoteInputSchema},
  output: {schema: MotivationalQuoteOutputSchema},
  prompt: `{% if taskCompleted %}Great job completing that task! Here's a motivational quote to keep you going:

{% else %}The Rival AI is gaining ground! Here's a fun reflection of its progress:

{% endif %}

{{getQuote}}
`,
  tools: [
    ai.defineTool({
      name: 'getQuote',
      description: 'Returns a motivational quote.',
      inputSchema: z.object({}),
      outputSchema: z.string(),
    }, async () => {
      const quotes = [
        'Believe you can and you’re halfway there.',
        'The only way to do great work is to love what you do.',
        'The future belongs to those who believe in the beauty of their dreams.',
        'Strive not to be a success, but rather to be of value.',
        'The best way to predict the future is to create it.',
        'Do not wait; the time will never be just right.',
        'Challenges are what make life interesting and overcoming them is what makes life meaningful.',
        'It always seems impossible until it’s done.',
      ];
      return quotes[Math.floor(Math.random() * quotes.length)];
    }),
  ],
});

const motivationalQuoteFlow = ai.defineFlow(
  {
    name: 'motivationalQuoteFlow',
    inputSchema: MotivationalQuoteInputSchema,
    outputSchema: MotivationalQuoteOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
