'use server';

/**
 * @fileOverview A flow for dynamically adjusting game difficulty based on user performance.
 *
 * - adjustDifficulty - A function that adjusts the game difficulty.
 * - AdjustDifficultyInput - The input type for the adjustDifficulty function.
 * - AdjustDifficultyOutput - The return type for the adjustDifficulty function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdjustDifficultyInputSchema = z.object({
  gameName: z.string().describe('The name of the game being played.'),
  userPerformance: z
    .number()
    .describe(
      'The user performance in the game, represented as a score or percentage.'
    ),
  currentDifficulty: z
    .string()
    .describe('The current difficulty level of the game.'),
});
export type AdjustDifficultyInput = z.infer<typeof AdjustDifficultyInputSchema>;

const AdjustDifficultyOutputSchema = z.object({
  newDifficulty: z
    .string()
    .describe('The new difficulty level of the game, e.g., Easy, Medium, Hard.'),
  reason: z
    .string()
    .describe(
      'The reason for the difficulty adjustment based on user performance.'
    ),
});
export type AdjustDifficultyOutput = z.infer<typeof AdjustDifficultyOutputSchema>;

export async function adjustDifficulty(
  input: AdjustDifficultyInput
): Promise<AdjustDifficultyOutput> {
  return adjustDifficultyFlow(input);
}

const adjustDifficultyPrompt = ai.definePrompt({
  name: 'adjustDifficultyPrompt',
  input: {schema: AdjustDifficultyInputSchema},
  output: {schema: AdjustDifficultyOutputSchema},
  prompt: `You are an AI game difficulty adjuster. You will receive the game name, the user's performance, and the current difficulty level. Based on this information, you will determine a new difficulty level and provide a reason for the adjustment.

Game Name: {{{gameName}}}
User Performance: {{{userPerformance}}}
Current Difficulty: {{{currentDifficulty}}}

Consider the following when determining the new difficulty level:
- If the user's performance is very high, increase the difficulty.
- If the user's performance is very low, decrease the difficulty.
- If the user's performance is moderate, maintain the current difficulty.

New Difficulty (Easy, Medium, Hard): 
Reason:
`,
});

const adjustDifficultyFlow = ai.defineFlow(
  {
    name: 'adjustDifficultyFlow',
    inputSchema: AdjustDifficultyInputSchema,
    outputSchema: AdjustDifficultyOutputSchema,
  },
  async input => {
    const {output} = await adjustDifficultyPrompt(input);
    return output!;
  }
);
