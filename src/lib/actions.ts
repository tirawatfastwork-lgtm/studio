'use server';

import {
  analyzeCompanyQualitatively,
  type AnalyzeCompanyQualitativelyInput,
  type AnalyzeCompanyQualitativelyOutput
} from '@/ai/flows/ai-powered-qualitative-analysis';
import {
  getExecutiveAnalysis as getExecutiveAnalysisFlow,
  type ExecutiveAnalysisInput,
  type ExecutiveAnalysisOutput,
} from '@/ai/flows/executive-analysis';
import type { NewsArticle, WatchlistItem } from '@/lib/types';
import { getWatchlist as getMockWatchlist } from './mock-data';

export async function getQualitativeAnalysis(input: AnalyzeCompanyQualitativelyInput): Promise<{ success: boolean, analysis?: AnalyzeCompanyQualitativelyOutput, error?: string }> {
  if (!process.env.GEMINI_API_KEY) {
    return { success: false, error: 'ฟีเจอร์นี้ต้องใช้ GEMINI_API_KEY โปรดตรวจสอบการตั้งค่าของคุณในไฟล์ .env' };
  }
  try {
    // Simulate a delay to show loading states
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const result = await analyzeCompanyQualitatively(input);
    return { success: true, analysis: result };
  } catch (error) {
    console.error('Error getting qualitative analysis:', error);
    return { success: false, error: 'เกิดข้อผิดพลาดในการวิเคราะห์ด้วย AI' };
  }
}

export async function getExecutiveAnalysis(input: ExecutiveAnalysisInput): Promise<{ success: boolean, analysis?: ExecutiveAnalysisOutput, error?: string }> {
   if (!process.env.GEMINI_API_KEY) {
    return { success: false, error: 'ฟีเจอร์นี้ต้องใช้ GEMINI_API_KEY โปรดตรวจสอบการตั้งค่าของคุณในไฟล์ .env' };
  }
  try {
    await new Promise(resolve => setTimeout(resolve, 1500));
    const result = await getExecutiveAnalysisFlow(input);
    return { success: true, analysis: result };
  } catch (error) {
    console.error('Error getting executive analysis:', error);
    return { success: false, error: 'เกิดข้อผิดพลาดในการวิเคราะห์ผู้บริหาร' };
  }
}

export async function getStockNews(query: string): Promise<{ success: boolean, articles?: NewsArticle[], error?: string }> {
  const apiKey = process.env.NEWS_API_KEY;
  if (!apiKey) {
    return { success: false, error: 'ฟีเจอร์นี้ต้องใช้ NEWS_API_KEY โปรดตรวจสอบการตั้งค่าของคุณ' };
  }

  const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&apiKey=${apiKey}&pageSize=5&sortBy=publishedAt&language=en`;

  try {
    const response = await fetch(url, { next: { revalidate: 3600 } }); // Cache news for 1 hour
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    
    const validArticles = data.articles.filter((article: any) => article.title !== '[Removed]');

    return { success: true, articles: validArticles };
  } catch (error) {
    console.error('Error fetching stock news:', error);
    return { success: false, error: 'ไม่สามารถดึงข้อมูลข่าวสารได้' };
  }
}

export async function getWatchlist(): Promise<{ success: boolean, watchlist?: WatchlistItem[], error?: string }> {
  try {
    // This will be replaced with a real database call
    const watchlist = await getMockWatchlist();
    return { success: true, watchlist };
  } catch (error) {
    console.error('Error fetching watchlist:', error);
    return { success: false, error: 'Could not fetch watchlist.' };
  }
}
