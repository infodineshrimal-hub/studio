'use server';

/**
 * @fileOverview A personalized game suggestion AI agent.
 *
 * - suggestGames - A function that suggests games based on user performance data.
 * - SuggestGamesInput - The input type for the suggestGames function.
 * - SuggestGamesOutput - The return type for the suggestGames function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestGamesInputSchema = z.object({
  gamePerformanceData: z
    .record(z.number())
    .describe(
      'A record of the user\u2019s performance in each game, with game names as keys and performance scores as values (0-100).'
    ),
  numberOfSuggestions: z
    .number()
    .int()
    .positive()
    .default(3)
    .describe('The number of game suggestions to return.'),
});
export type SuggestGamesInput = z.infer<typeof SuggestGamesInputSchema>;

const SuggestGamesOutputSchema = z.object({
  suggestions: z
    .array(z.string())
    .describe('An array of game names suggested for the user.'),
});
export type SuggestGamesOutput = z.infer<typeof SuggestGamesOutputSchema>;

export async function suggestGames(
  input: SuggestGamesInput
): Promise<SuggestGamesOutput> {
  return suggestGamesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestGamesPrompt',
  input: {schema: SuggestGamesInputSchema},
  output: {schema: SuggestGamesOutputSchema},
  prompt: `You are an AI-powered game suggestion engine designed to help users improve their cognitive skills. Based on the user's performance data in different games, you will suggest games that target their weak areas.

Here is the user's game performance data:
{{#each (each gamePerformanceData)}}  {{@key}}: {{this}}\n{{/each}}

Please suggest {{numberOfSuggestions}} games that the user should play to improve their skills. Only include the names of the games in the suggestions array. Do not explain your reasoning.
`,
});

const suggestGamesFlow = ai.defineFlow(
  {
    name: 'suggestGamesFlow',
    inputSchema: SuggestGamesInputSchema,
    outputSchema: SuggestGamesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
