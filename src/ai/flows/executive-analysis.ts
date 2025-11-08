'use server';
/**
 * @fileOverview An AI-powered executive analysis flow.
 *
 * - getExecutiveAnalysis - A function that initiates the executive analysis process.
 * - ExecutiveAnalysisInput - The input type for the getExecutiveAnalysis function.
 * - ExecutiveAnalysisOutput - The return type for the getExecutiveAnalysis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExecutiveAnalysisInputSchema = z.object({
  companyName: z.string().describe('The name of the company to analyze.'),
  ticker: z.string().describe('The ticker symbol of the company.'),
});
export type ExecutiveAnalysisInput = z.infer<typeof ExecutiveAnalysisInputSchema>;

const ExecutiveAnalysisOutputSchema = z.object({
  executiveAnalysis: z.string().describe("An AI-powered analysis of the company's executive leadership."),
});
export type ExecutiveAnalysisOutput = z.infer<typeof ExecutiveAnalysisOutputSchema>;

export async function getExecutiveAnalysis(input: ExecutiveAnalysisInput): Promise<ExecutiveAnalysisOutput> {
  return executiveAnalysisFlow(input);
}

const executiveAnalysisPrompt = ai.definePrompt({
  name: 'executiveAnalysisPrompt',
  input: {schema: ExecutiveAnalysisInputSchema},
  output: {schema: ExecutiveAnalysisOutputSchema},
  prompt: `You are an expert financial analyst specializing in leadership and management.

  Analyze the executive leadership team of the following company. Focus on the CEO and key C-suite executives.
  Discuss their experience, track record, tenure at the company, and any notable achievements or controversies.
  Provide a concise but insightful analysis of their leadership's strengths and potential weaknesses.

  Structure your analysis with a section for each key executive.
  NOTE: Use markdown for formatting (e.g., headings, bullet points).

  Company Name: {{{companyName}}}
  Ticker Symbol: {{{ticker}}}
  `,
});

const executiveAnalysisFlow = ai.defineFlow(
  {
    name: 'executiveAnalysisFlow',
    inputSchema: ExecutiveAnalysisInputSchema,
    outputSchema: ExecutiveAnalysisOutputSchema,
  },
  async input => {
    const {output} = await executiveAnalysisPrompt(input);
    return output!;
  }
);
