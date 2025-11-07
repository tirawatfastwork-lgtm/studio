'use server';

import {
  analyzeCompanyQualitatively,
  type AnalyzeCompanyQualitativelyInput,
} from '@/ai/flows/ai-powered-qualitative-analysis';

export async function getQualitativeAnalysis(input: AnalyzeCompanyQualitativelyInput) {
  try {
    // Simulate a delay to show loading states
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const result = await analyzeCompanyQualitatively(input);
    return { success: true, analysis: result.qualitativeAnalysis };
  } catch (error) {
    console.error('Error getting qualitative analysis:', error);
    return { success: false, error: 'เกิดข้อผิดพลาดในการวิเคราะห์ด้วย AI' };
  }
}
