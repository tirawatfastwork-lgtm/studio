
'use server';

import {
  analyzeCompanyQualitatively,
  type AnalyzeCompanyQualitativelyInput,
  type AnalyzeCompanyQualitativelyOutput
} from '@/ai/flows/ai-powered-qualitative-analysis';
import {
  getExecutiveAnalysis as getExecutiveAnalysisFlow,
  type ExecutiveAnalysisInput,
  type ExecutiveAnalysisOutput
} from '@/ai/flows/executive-analysis';
import type { NewsArticle, Stock, StockSearchResult } from '@/lib/types';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, setDoc } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';


// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export async function searchStocks(query: string): Promise<StockSearchResult[]> {
  if (!query) return [];

  try {
      const stocksRef = collection(db, 'stocks');
      const querySnapshot = await getDocs(stocksRef);

      const allStocks = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
              ticker: data.ticker,
              companyName: data.companyName,
          } as StockSearchResult;
      });

      const upperCaseQuery = query.toUpperCase();
      const results = allStocks.filter(stock =>
          stock.ticker.toUpperCase().includes(upperCaseQuery) ||
          stock.companyName.toUpperCase().includes(upperCaseQuery)
      );

      return results;
  } catch (error) {
      console.error('Error searching stocks from Firestore:', error);
      return [];
  }
}


export async function getQualitativeAnalysis(input: AnalyzeCompanyQualitativelyInput): Promise<{ success: boolean, analysis?: AnalyzeCompanyQualitativelyOutput, error?: string }> {
  if (!process.env.GEMINI_API_KEY) {
    return { success: false, error: 'ฟีเจอร์นี้ต้องใช้ GEMINI_API_KEY โปรดตรวจสอบการตั้งค่าของคุณในไฟล์ .env' };
  }
  try {
    const result = await analyzeCompanyQualitatively(input);
    return { success: true, analysis: result };
  } catch (error) {
    console.error('Error in getQualitativeAnalysis:', error);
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
    console.error('Error in getExecutiveAnalysis:', error);
    return { success: false, error: 'เกิดข้อผิดพลาดในการวิเคราะห์ผู้บริหารด้วย AI' };
  }
}


export async function getStockNews(query: string, ticker: string): Promise<{ success: boolean, articles?: NewsArticle[], error?: string }> {
    const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
    if (!apiKey) {
      return { success: false, error: 'News API key is not configured.' };
    }
    try {
        const response = await fetch(`https://www.alphavantage.co/query?function=NEWS_SENTIMENT&tickers=${ticker}&apikey=${apiKey}`);
        const data = await response.json() as any;

        let apiNote = data['Note'] || data['Information'];
        if (apiNote) {
            return { success: false, error: 'ไม่สามารถดึงข้อมูลข่าวได้เนื่องจากข้อจำกัดของ API' };
        }

        if(data.feed && Array.isArray(data.feed)) {
            return { success: true, articles: data.feed.slice(0, 10) };
        }
        return { success: true, articles: [] };
    } catch (error) {
        console.error('Failed to fetch news:', error);
        return { success: false, error: 'Failed to fetch news.' };
    }
}


export async function seedStockData(ticker: string, stockDataJson: string): Promise<{ success: boolean, error?: string }> {
  if (!ticker || !stockDataJson) {
    return { success: false, error: "Ticker and JSON data are required." };
  }
  
  let stockData: Omit<Stock, 'ticker'>;
  try {
    stockData = JSON.parse(stockDataJson);
  } catch (e) {
    return { success: false, error: "Invalid JSON format." };
  }

  try {
    const stockDocRef = doc(db, 'stocks', ticker.toUpperCase());
    await setDoc(stockDocRef, { ticker: ticker.toUpperCase(), ...stockData });
    return { success: true };
  } catch (error: any) {
    console.error(`Failed to seed ${ticker}:`, error);
    return { success: false, error: `Failed to save data to Firestore: ${error.message}` };
  }
}
