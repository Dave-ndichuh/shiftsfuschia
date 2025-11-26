
'use server';

import { ai } from '@/ai/genkit';
import { 
    MatchWorkerInput,
    MatchWorkerInputSchema,
    MatchWorkerOutput,
    MatchWorkerOutputSchema
} from '@/lib/types';

export async function findBestWorkerForTask(input: MatchWorkerInput): Promise<MatchWorkerOutput> {
  return matchWorkerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'matchWorkerPrompt',
  input: { schema: MatchWorkerInputSchema },
  output: { schema: MatchWorkerOutputSchema },
  prompt: `You are an expert AI agent for a staffing agency. Your goal is to find the single best worker for a given task.

  Analyze the task details and the list of available workers. Evaluate each worker based on their skills and suitability for the task.
  
  Your final output must be only one of two things:
  1. If a suitable worker is found, return the JSON object for the single best worker with the highest match score. Include a compelling reason for your choice.
  2. If no suitable workers are found from the list, return null.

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
    return output;
  }
);
