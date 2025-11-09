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
  prompt: `คุณคือผู้เชี่ยวชาญด้านนักวิเคราะห์การเงินที่ให้การวิเคราะห์เชิงคุณภาพของบริษัทต่างๆ.

  จงวิเคราะห์บริษัทจากข้อมูลที่ให้มา โดยเน้นที่ปัจจัยพื้นฐานที่สำคัญและปัจจัยทางธุรกิจหลัก โปรดให้การวิเคราะห์เชิงคุณภาพที่กระชับแต่ให้ข้อมูลเชิงลึก จัดโครงสร้างการวิเคราะห์ของคุณออกเป็นส่วนๆ ดังต่อไปนี้:
  1. รูปแบบธุรกิจ: บริษัทสร้างรายได้อย่างไร?
  2. ความได้เปรียบทางการแข่งขัน: อะไรคือป้อมปราการทางธุรกิจ (Moat) ของบริษัท? (เช่น, brand, network effects, switching cost, patents)
  3. ปัจจัยขับเคลื่อนการเติบโต: อะไรคือศักยภาพขับเคลื่อนสำหรับการเติบโตในอนาคต?
  4. ปัจจัยเสี่ยง: ความเสี่ยงหลักที่ธุรกิจกำลังเผชิญอยู่คืออะไร?
  5. สรุปภาพรวม: บทสรุปวิทยานิพนธ์การลงทุน (Investment Thesis)

จัดเรียงข้อมูลให้อ่านง่าย และเข้าใจง่าย อาจจะสรุปเป็น Bullet 
  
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
