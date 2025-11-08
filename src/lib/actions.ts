'use server';

import {
  analyzeCompanyQualitatively,
  type AnalyzeCompanyQualitativelyInput,
} from '@/ai/flows/ai-powered-qualitative-analysis';
import {
  getExecutiveAnalysis as getExecutiveAnalysisFlow,
  type ExecutiveAnalysisInput,
} from '@/ai/flows/executive-analysis';
import type { NewsArticle } from '@/lib/types';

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

export async function getExecutiveAnalysis(input: ExecutiveAnalysisInput) {
  try {
    await new Promise(resolve => setTimeout(resolve, 1500));
    const result = await getExecutiveAnalysisFlow(input);
    return { success: true, analysis: result.executiveAnalysis };
  } catch (error) {
    console.error('Error getting executive analysis:', error);
    return { success: false, error: 'เกิดข้อผิดพลาดในการวิเคราะห์ผู้บริหาร' };
  }
}

export async function getStockNews(query: string): Promise<{ success: boolean, articles?: NewsArticle[], error?: string }> {
  const apiKey = process.env.NEWS_API_KEY;
  if (!apiKey) {
    // Don't log an error to the console, just return a friendly error for the UI.
    return { success: false, error: 'News API is not configured. Please add your NEWS_API_KEY to the .env file.' };
  }

  const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&apiKey=${apiKey}&pageSize=5&sortBy=publishedAt&language=en`;

  try {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    
    // Filter out articles that have been removed
    const validArticles = data.articles.filter((article: any) => article.title !== '[Removed]');

    return { success: true, articles: validArticles };
  } catch (error) {
    console.error('Error fetching stock news:', error);
    return { success: false, error: 'ไม่สามารถดึงข้อมูลข่าวสารได้' };
  }
}
