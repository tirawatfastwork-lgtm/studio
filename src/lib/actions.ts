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
import type { NewsArticle, Stock, WatchlistItem } from '@/lib/types';
// We will replace these with google-sheets functions later
import { getCompanyNews, getQuote, getStockMetrics, searchStocks as alphaSearchStocks } from './alpha-vantage';


export async function getQualitativeAnalysis(input: AnalyzeCompanyQualitativelyInput): Promise<{ success: boolean, analysis?: AnalyzeCompanyQualitativelyOutput, error?: string }> {
  if (!process.env.GEMINI_API_KEY) {
    return { success: false, error: 'ฟีเจอร์นี้ต้องใช้ GEMINI_API_KEY โปรดตรวจสอบการตั้งค่าของคุณในไฟล์ .env' };
  }
  try {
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
    const result = await getExecutiveAnalysisFlow(input);
    return { success: true, analysis: result };
  } catch (error) {
    console.error('Error getting executive analysis:', error);
    return { success: false, error: 'เกิดข้อผิดพลาดในการวิเคราะห์ผู้บริหาร' };
  }
}

// This will be removed or changed to a different news source later, as it requires an API key.
export async function getStockNews(query: string, ticker: string): Promise<{ success: boolean, articles?: NewsArticle[], error?: string }> {
    return { success: true, articles: [] };
}

// Mock watchlist for now, this would come from a database
const MOCK_WATCHLIST_TICKERS: string[] = [];

export async function getWatchlist(): Promise<{ success: boolean, watchlist?: WatchlistItem[], error?: string }> {
  // For a new user, the watchlist will be empty.
  if (MOCK_WATCHLIST_TICKERS.length === 0) {
    return { success: true, watchlist: [] };
  }
  // This function will be updated to fetch data from the Google Sheet.
  return { success: true, watchlist: [] };
}

// Search will need a new strategy, as Google Sheets doesn't have a native search API.
// We might read all tickers into memory and search from there.
export async function searchStocks(query: string): Promise<{ ticker: string, companyName: string }[]> {
    if (!query) return [];
    // This will be reimplemented to search from the Google Sheet data.
    return [];
}
