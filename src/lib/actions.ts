'use server';

import {
  analyzeCompanyQualitatively,
  type AnalyzeCompanyQualitativelyInput,
} from '@/ai/flows/ai-powered-qualitative-analysis';
import {
  getExecutiveAnalysis as getExecutiveAnalysisFlow,
  type ExecutiveAnalysisInput,
} from '@/ai/flows/executive-analysis';
import type { NewsArticle, Stock } from '@/lib/types';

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
    return { success: false, error: 'ฟีเจอร์นี้ต้องใช้ NEWS_API_KEY โปรดตรวจสอบการตั้งค่าของคุณ' };
  }

  const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&apiKey=${apiKey}&pageSize=5&sortBy=publishedAt&language=en`;

  try {
    const response = await fetch(url, { cache: 'no-store' });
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

async function fetchAlphaVantageData(params: Record<string, string>) {
    const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
    if (!apiKey) {
        throw new Error('Alpha Vantage API key is not configured.');
    }
    const url = new URL('https://www.alphavantage.co/query');
    url.search = new URLSearchParams({ ...params, apikey: apiKey }).toString();

    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    if (data['Error Message'] || data['Information']) {
      // Information key is used for rate limiting messages
      console.warn('Alpha Vantage API error/info:', data['Error Message'] || data['Information']);
      return null;
    }
    return data;
}

export async function getRealStockData(ticker: string): Promise<Stock | null> {
    try {
        const overviewPromise = fetchAlphaVantageData({ function: 'OVERVIEW', symbol: ticker });
        const timeSeriesPromise = fetchAlphaVantageData({ function: 'TIME_SERIES_DAILY_ADJUSTED', symbol: ticker });

        const [overview, timeSeries] = await Promise.all([overviewPromise, timeSeriesPromise]);
        
        if (!overview || !overview.Symbol || !timeSeries || !timeSeries['Time Series (Daily)']) {
            console.warn(`Incomplete data for ${ticker} from Alpha Vantage.`);
            return null;
        }

        const dailySeries = timeSeries['Time Series (Daily)'];
        const dates = Object.keys(dailySeries).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
        const latestDate = dates[0];
        const previousDate = dates[1];

        const latestClose = parseFloat(dailySeries[latestDate]['4. close']);
        const previousClose = parseFloat(dailySeries[previousDate]['4. close']);
        const changePercent = ((latestClose - previousClose) / previousClose) * 100;
        
        const priceHistory = dates.slice(0, 365).reverse().map(date => ({
            date: date,
            price: parseFloat(dailySeries[date]['4. close']),
        }));

        return {
            ticker: overview.Symbol,
            companyName: overview.Name,
            price: latestClose,
            changePercent: changePercent,
            marketCap: parseFloat(overview.MarketCapitalization),
            peRatio: parseFloat(overview.PERatio),
            pegRatio: parseFloat(overview.PEGRatio),
            psRatio: parseFloat(overview.PriceToSalesRatioTTM),
            epsGrowth: parseFloat(overview.QuarterlyEarningsGrowthYOY),
            dividendYield: parseFloat(overview.DividendYield) * 100,
            payoutRatio: parseFloat(overview.PayoutRatio) * 100,
            businessSummary: overview.Description,
            priceHistory: priceHistory,
            // Financials, ratios and dividends are left empty as we are not fetching them yet
            // to avoid hitting API limits during development.
            financials: {
                incomeStatement: { labels: [], data: [] },
                balanceSheet: { labels: [], data: [] },
                cashFlow: { labels: [], data: [] },
            },
            ratios: [],
            dividends: [],
        };
    } catch (error) {
        console.error(`Error fetching real stock data for ${ticker}:`, error);
        return null;
    }
}

export async function searchRealStocks(query: string): Promise<{ ticker: string, companyName: string }[]> {
  if (!query) return [];
  try {
      const data = await fetchAlphaVantageData({ function: 'SYMBOL_SEARCH', keywords: query });
      if (!data || !data.bestMatches) {
          return [];
      }
      return data.bestMatches.map((match: any) => ({
          ticker: match['1. symbol'],
          companyName: match['2. name'],
      }));
  } catch (error) {
      console.error('Error searching stocks:', error);
      return [];
  }
}
