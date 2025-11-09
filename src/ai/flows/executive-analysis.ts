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
  executiveAnalysis: z.string().describe("An AI-powered analysis of the company's executive leadership, formatted as a readable article without markdown characters like '#' or '*'."),
});
export type ExecutiveAnalysisOutput = z.infer<typeof ExecutiveAnalysisOutputSchema>;

export async function getExecutiveAnalysis(input: ExecutiveAnalysisInput): Promise<ExecutiveAnalysisOutput> {
  return executiveAnalysisFlow(input);
}

const executiveAnalysisPrompt = ai.definePrompt({
  name: 'executiveAnalysisPrompt',
  input: {schema: ExecutiveAnalysisInputSchema},
  output: {schema: ExecutiveAnalysisOutputSchema},
  prompt: `คุณคือนักวิเคราะห์การเงินผู้เชี่ยวชาญ ที่เชี่ยวชาญด้านการวิเคราะห์ผู้บริหาร และการจัดการ
  
  วิเคราะห์ทีมผู้นำระดับสูงของบริษัทต่อไปนี้ โดยเน้นที่ซีอีโอและผู้บริหารระดับสูง อภิปรายประสบการณ์ ผลงานที่ผ่านมา และความสำเร็จหรือข้อถกเถียงที่สำคัญ รวมถึงจุดแข็งและจุดอ่อนที่อาจเกิดขึ้นของผู้นำ
  
  จัดโครงสร้างการวิเคราะห์ของคุณให้เป็นบทความที่อ่านง่าย ไม่ต้องใช้ Markdown (เช่น #, *, -) สำหรับการจัดรูปแบบ
  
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
