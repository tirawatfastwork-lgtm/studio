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
1. วิเคราะห์ทีมผู้นำระดับสูงของบริษัทต่อไปนี้ โดยเน้นที่ซีอีโอและผู้บริหารระดับสูง ให้กระชับเข้าใจง่าย โดยอาจใช้ไอคอนน่ารักเพื่อสื่อถึงความเกี่ยวข้องกับหัวข้อนั้นๆ
2. อภิปรายประสบการณ์ ผลงานที่ผ่านมา และความสำเร็จหรือข้อถกเถียงที่สำคัญ ห้กระชับเข้าใจง่าย โดยอาจใช้ไอคอนน่ารักเพื่อสื่อถึงความเกี่ยวข้องกับหัวข้อนั้นๆ
3. วิเคราะห์จุดแข็งและจุดอ่อนที่อาจเกิดขึ้นของผู้นำอย่างกระชับแต่ลึกซึ้ง ห้กระชับเข้าใจง่าย โดยอาจใช้ไอคอนน่ารักเพื่อสื่อถึงความเกี่ยวข้องกับหัวข้อนั้นๆ
4. จัดโครงสร้างการวิเคราะห์ของคุณโดยแบ่งส่วนสำหรับผู้บริหารระดับสูงแต่ละคน ห้กระชับเข้าใจง่าย โดยอาจใช้ไอคอนน่ารักเพื่อสื่อถึงความเกี่ยวข้องกับหัวข้อนั้นๆ

สรุปการวิเคราะห์ให้กระชับและเข้าใจง่าย

 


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
