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
import { getCompanyNews, getQuote, getStockMetrics, getStockProfile } from './finnhub';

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

export async function getStockNews(query: string, ticker: string): Promise<{ success: boolean, articles?: NewsArticle[], error?: string }> {
  if (!process.env.FINNHUB_API_KEY) {
    return { success: false, error: 'ฟีเจอร์นี้ต้องใช้ FINNHUB_API_KEY โปรดตรวจสอบการตั้งค่าของคุณ' };
  }

  try {
    const articles = await getCompanyNews(ticker);
    return { success: true, articles };
  } catch (error) {
    console.error('Error fetching stock news:', error);
    if (error instanceof Error) {
        return { success: false, error: error.message };
    }
    return { success: false, error: 'ไม่สามารถดึงข้อมูลข่าวสารได้' };
  }
}

// Mock watchlist for now, this would come from a database
const MOCK_WATCHLIST_TICKERS = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA'];

export async function getWatchlist(): Promise<{ success: boolean, watchlist?: WatchlistItem[], error?: string }> {
  if (!process.env.FINNHUB_API_KEY) {
    return { success: false, error: 'ฟีเจอร์นี้ต้องใช้ FINNHUB_API_KEY' };
  }
  try {
    const watchlistData = await Promise.all(
        MOCK_WATCHLIST_TICKERS.map(async (ticker) => {
            const profile = await getStockProfile(ticker);
            const quote = await getQuote(ticker);
            const metrics = await getStockMetrics(ticker);

            return {
              ticker: ticker,
              companyName: profile?.name ?? 'N/A',
              price: quote?.c ?? 0,
              changePercent: quote?.dp ?? 0,
              peRatio: metrics?.peAnnual ?? null,
              pegRatio: metrics?.pegAnnual ?? null,
              psRatio: metrics?.psAnnual ?? null,
              revenueGrowthYoY: metrics?.revenueGrowthQuarterlyYoy ?? 0,
              netIncomeGrowthYoY: metrics?.netIncomeGrowthQuarterlyYoy ?? 0,
            } as WatchlistItem
        })
    );
    
    return { success: true, watchlist: watchlistData };

  } catch (error) {
    console.error('Error fetching watchlist:', error);
    if (error instanceof Error) {
        return { success: false, error: error.message };
    }
    return { success: false, error: 'ไม่สามารถโหลดข้อมูล Watchlist ได้' };
  }
}

export async function searchStocks(query: string): Promise<{ ticker: string, companyName: string }[]> {
    if (!process.env.FINNHUB_API_KEY) {
        console.error('FINNHUB_API_KEY is not set');
        return [];
    }
    if (!query) return [];

    try {
        const res = await fetch(`https://finnhub.io/api/v1/search?q=${query}&token=${process.env.FINNHUB_API_KEY}`);
        const data = await res.json();

        if (data.result) {
            return data.result
                .filter((item: any) => !item.symbol.includes('.')) // Filter out non-common stocks
                .map((item: any) => ({
                    ticker: item.symbol,
                    companyName: item.description,
                }));
        }
        return [];
    } catch (error) {
        console.error('Error searching stocks:', error);
        return [];
    }
}
