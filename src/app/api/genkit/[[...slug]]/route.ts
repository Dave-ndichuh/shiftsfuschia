// src/app/api/genkit/[[...slug]]/route.ts
import { genkitNextHandler } from '@genkit-ai/next/plugin';
import { defineFlows } from '@/ai/dev';

// This initializes your Genkit flows
defineFlows();

export const { GET, POST } = genkitNextHandler();

// This is the Vercel-specific way to configure the max duration for a serverless function.
// See https://vercel.com/docs/functions/serverless-functions/runtimes#max-duration
export const maxDuration = 120; // 2 minutes
