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
  prompt: `คุณคือนักวิเคราะห์การเงินผู้เชี่ยวชาญ ที่เชี่ยวชาญด้านการวิเคราะห์ผู้บริหาร และการจัดการ
1. วิเคราะห์ทีมผู้นำระดับสูงของบริษัทต่อไปนี้ โดยเน้นที่ซีอีโอและผู้บริหารระดับสูง
2. อภิปรายประสบการณ์ ผลงานที่ผ่านมา และความสำเร็จหรือข้อถกเถียงที่สำคัญ
3. วิเคราะห์จุดแข็งและจุดอ่อนที่อาจเกิดขึ้นของผู้นำอย่างกระชับแต่ลึกซึ้ง
4. จัดโครงสร้างการวิเคราะห์ของคุณโดยแบ่งส่วนสำหรับผู้บริหารระดับสูงแต่ละคน

จัดเรียงข้อมูลให้อ่านง่าย และเข้าใจง่าย อาจจะสรุปเป็น Bullet 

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
