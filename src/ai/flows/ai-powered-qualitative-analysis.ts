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
  businessModel: z.string().describe('บทวิเคราะห์รูปแบบธุรกิจ: บริษัทสร้างรายได้อย่างไร'),
  competitiveAdvantage: z.string().describe('บทวิเคราะห์ความได้เปรียบทางการแข่งขัน: อะไรคือป้อมปราการทางธุรกิจ (Moat)'),
  growthDrivers: z.string().describe('บทวิเคราะห์ปัจจัยขับเคลื่อนการเติบโต: อะไรคือศักยภาพขับเคลื่อนสำหรับการเติบโตในอนาคต'),
  riskFactors: z.string().describe('บทวิเคราะห์ปัจจัยเสี่ยง: ความเสี่ยงหลักที่ธุรกิจกำลังเผชิญอยู่คืออะไร'),
  summary: z.string().describe('สรุปภาพรวมและวิทยานิพนธ์การลงทุน (Investment Thesis)'),
});
export type AnalyzeCompanyQualitativelyOutput = z.infer<typeof AnalyzeCompanyQualitativelyOutputSchema>;

export async function analyzeCompanyQualitatively(input: AnalyzeCompanyQualitativelyInput): Promise<AnalyzeCompanyQualitativelyOutput> {
  return analyzeCompanyQualitativelyFlow(input);
}

const analyzeCompanyQualitativelyPrompt = ai.definePrompt({
  name: 'analyzeCompanyQualitativelyPrompt',
  input: {schema: AnalyzeCompanyQualitativelyInputSchema},
  output: {schema: AnalyzeCompanyQualitativelyOutputSchema},
  prompt: `คุณคือผู้เชี่ยวชาญด้านนักวิเคราะห์การเงินที่ให้การวิเคราะห์เชิงคุณภาพของบริษัทต่างๆ.

  จงวิเคราะห์บริษัทจากข้อมูลที่ให้มา และสรุปประเด็นสำคัญลงในแต่ละหัวข้อต่อไปนี้ให้กระชับและเข้าใจง่าย:
  
  - รูปแบบธุรกิจ
  - ความได้เปรียบทางการแข่งขัน
  - ปัจจัยขับเคลื่อนการเติบโต
  - ปัจจัยเสี่ยง
  - สรุปภาพรวม
 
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
