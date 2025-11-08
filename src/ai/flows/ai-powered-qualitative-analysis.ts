'use server';
/**
 * @fileOverview An AI-powered qualitative analysis flow for company fundamentals and business factors.
 *
 * - analyzeCompanyQualitatively - A function that initiates the qualitative analysis process.
 * - AnalyzeCompanyQualitativelyInput - The input type for the analyzeCompanyQualitatively function.
 * - AnalyzeCompanyQualitativelyOutput - The return type for the analyzeCompanyQualitatively function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeCompanyQualitativelyInputSchema = z.object({
  companyName: z.string().describe('The name of the company to analyze.'),
  ticker: z.string().describe('The ticker symbol of the company.'),
  businessSummary: z.string().describe('A summary of the company and its business.'),
});
export type AnalyzeCompanyQualitativelyInput = z.infer<typeof AnalyzeCompanyQualitativelyInputSchema>;

const AnalyzeCompanyQualitativelyOutputSchema = z.object({
  qualitativeAnalysis: z.string().describe('An AI-powered qualitative analysis of the company, its fundamentals, and business factors.'),
});
export type AnalyzeCompanyQualitativelyOutput = z.infer<typeof AnalyzeCompanyQualitativelyOutputSchema>;

export async function analyzeCompanyQualitatively(input: AnalyzeCompanyQualitativelyInput): Promise<AnalyzeCompanyQualitativelyOutput> {
  return analyzeCompanyQualitativelyFlow(input);
}

const analyzeCompanyQualitativelyPrompt = ai.definePrompt({
  name: 'analyzeCompanyQualitativelyPrompt',
  input: {schema: AnalyzeCompanyQualitativelyInputSchema},
  output: {schema: AnalyzeCompanyQualitativelyOutputSchema},
  prompt: `You are an expert financial analyst providing qualitative analysis of companies.

  Analyze the company based on the provided information, focusing on key fundamentals and business factors.
  Provide a concise yet insightful qualitative analysis. Structure your analysis into the following sections:
  - Business Model: How does the company make money?
  - Competitive Advantage: What is their moat? (e.g., brand, network effects, patents)
  - Growth Catalysts: What are the potential drivers for future growth?
  - Risk Factors: What are the key risks facing the business?
  - Overall Conclusion: A summary of the investment thesis.

  NOTE: Use markdown for formatting (e.g., headings, bullet points).

  Company Name: {{{companyName}}}
  Ticker Symbol: {{{ticker}}}
  Business Summary: {{{businessSummary}}}
  `,
});

const analyzeCompanyQualitativelyFlow = ai.defineFlow(
  {
    name: 'analyzeCompanyQualitativelyFlow',
    inputSchema: AnalyzeCompanyQualitativelyInputSchema,
    outputSchema: AnalyzeCompanyQualitativelyOutputSchema,
  },
  async input => {
    const {output} = await analyzeCompanyQualitativelyPrompt(input);
    return output!;
  }
);
