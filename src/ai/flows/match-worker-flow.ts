
'use server';

import { ai } from '@/ai/genkit';
import { 
    Worker, 
    Task,
    MatchWorkerInput,
    MatchWorkerInputSchema,
    MatchWorkerOutput,
    MatchWorkerOutputSchema
} from '@/lib/types';
import { z } from 'zod';


export async function findBestWorkerForTask(input: MatchWorkerInput): Promise<MatchWorkerOutput> {
  return matchWorkerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'matchWorkerPrompt',
  input: { schema: MatchWorkerInputSchema },
  output: { schema: MatchWorkerOutputSchema },
  prompt: `You are an expert AI assistant for a staffing agency. Your goal is to find the best workers for a given task.

  Analyze the task details and the list of available workers. For each worker, provide a match score between 0.0 (not a fit) and 1.0 (perfect fit).
  Also provide a short, compelling reason for why they are a good match, highlighting their most relevant skills or experience.

  Return a list of worker matches, sorted from the highest score to the lowest.

  **Task Details:**
  - Description: {{{task.description}}}
  - Required Skills: {{#if task.requiredSkills}}{{#each task.requiredSkills}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}None specified{{/if}}

  **Available Workers:**
  ---
  {{#each workers}}
  - **Worker ID:** {{{id}}}
    - **Name:** {{{firstName}}} {{{lastName}}}
    - **Skills:** {{#if skills}}{{#each skills}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}No skills listed{{/if}}
  ---
  {{/each}}
  `,
});

const matchWorkerFlow = ai.defineFlow(
  {
    name: 'matchWorkerFlow',
    inputSchema: MatchWorkerInputSchema,
    outputSchema: MatchWorkerOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
        throw new Error("The AI failed to return any matches.");
    }
    // The model should already return sorted data, but we sort here just in case.
    return output.sort((a, b) => b.score - a.score);
  }
);
