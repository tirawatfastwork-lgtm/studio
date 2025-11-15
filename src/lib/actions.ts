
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
import fetch from 'node-fetch';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function fetchStockData(ticker: string): Promise<Stock | null> {
  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
  if (!apiKey) {
    console.error("ALPHA_VANTAGE_API_KEY is not set.");
    return null;
  }

  try {
    console.log(`Fetching OVERVIEW for ${ticker}`);
    const overviewRes = await fetch(`https://www.alphavantage.co/query?function=OVERVIEW&symbol=${ticker}&apikey=${apiKey}`);
    const overview = await overviewRes.json() as any;

    let apiNote = overview['Note'] || overview['Information'];
    if (apiNote) {
      console.error(`Alpha Vantage API (OVERVIEW) for ${ticker}: ${apiNote}`);
      return null;
    }
     if (!overview.Symbol) {
      console.log(`No valid data found for ticker (OVERVIEW): ${ticker}`);
      return null;
    }
    
    await delay(15000); // Wait 15 seconds

    console.log(`Fetching TIME_SERIES_DAILY_ADJUSTED for ${ticker}`);
    const timeSeriesRes = await fetch(`https://www.alphavantage.co/query?function=TIME_SERIES_DAILY_ADJUSTED&symbol=${ticker}&apikey=${apiKey}`);
    const timeSeries = await timeSeriesRes.json() as any;

    apiNote = timeSeries['Note'] || timeSeries['Information'];
    if (apiNote) {
      console.error(`Alpha Vantage API (TIME_SERIES) for ${ticker}: ${apiNote}`);
      return null;
    }
    const dailyData = timeSeries['Time Series (Daily)'];
    if (!dailyData) {
        console.log(`No time series data for ${ticker}`);
        return null;
    }
    
    await delay(15000);

    console.log(`Fetching INCOME_STATEMENT for ${ticker}`);
    const incomeRes = await fetch(`https://www.alphavantage.co/query?function=INCOME_STATEMENT&symbol=${ticker}&apikey=${apiKey}`);
    const incomeData = await incomeRes.json() as any;
    apiNote = incomeData['Note'] || incomeData['Information'];
     if (apiNote) {
      console.error(`Alpha Vantage API (INCOME) for ${ticker}: ${apiNote}`);
    }

    await delay(15000);

    console.log(`Fetching BALANCE_SHEET for ${ticker}`);
    const balanceRes = await fetch(`https://www.alphavantage.co/query?function=BALANCE_SHEET&symbol=${ticker}&apikey=${apiKey}`);
    const balanceData = await balanceRes.json() as any;
    apiNote = balanceData['Note'] || balanceData['Information'];
    if (apiNote) {
      console.error(`Alpha Vantage API (BALANCE) for ${ticker}: ${apiNote}`);
    }
    
    await delay(15000);

    console.log(`Fetching CASH_FLOW for ${ticker}`);
    const cashflowRes = await fetch(`https://www.alphavantage.co/query?function=CASH_FLOW&symbol=${ticker}&apikey=${apiKey}`);
    const cashflowData = await cashflowRes.json() as any;
    apiNote = cashflowData['Note'] || cashflowData['Information'];
    if (apiNote) {
      console.error(`Alpha Vantage API (CASHFLOW) for ${ticker}: ${apiNote}`);
    }

    const sortedDates = Object.keys(dailyData).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    const latestDate = sortedDates[0];
    const previousDate = sortedDates[1];
    
    if(!latestDate || !previousDate) {
        console.error(`Not enough price history for ${ticker} to calculate change.`);
        return null;
    };

    const latestPrice = parseFloat(dailyData[latestDate]['4. close']);
    const prevPrice = parseFloat(dailyData[previousDate]['4. close']);

    const formatFinancialStatement = (rawData: any) => {
        if (!rawData.annualReports || rawData.annualReports.length === 0) {
            return { labels: [], data: [] };
        }
        const reports = rawData.annualReports.slice(0, 5).reverse();
        const labels = reports.map((r: any) => r.fiscalDateEnding.substring(0, 4));
        
        const allMetrics = new Set<string>();
        reports.forEach((r: any) => {
            Object.keys(r).forEach(key => {
                if (key !== 'fiscalDateEnding' && key !== 'reportedCurrency') {
                    allMetrics.add(key);
                }
            });
        });

        const metricDisplayNames: { [key: string]: string } = {
            'totalRevenue': 'Total Revenue',
            'netIncome': 'Net Income',
        };

        const data = Array.from(allMetrics).map(metricKey => {
            const displayName = metricDisplayNames[metricKey] || metricKey.replace(/([A-Z])/g, ' $1').trim();
            return {
                metric: displayName,
                values: reports.map((r: any) => {
                  const value = r[metricKey];
                  return value === 'None' || value === undefined ? '-' : parseFloat(value) / 1_000_000;
                })
            }
        });

        return { labels, data };
    };

    const stock: Stock = {
      ticker: overview.Symbol,
      companyName: overview.Name,
      price: latestPrice,
      changePercent: ((latestPrice - prevPrice) / prevPrice) * 100,
      marketCap: parseFloat(overview.MarketCapitalization),
      peRatio: parseFloat(overview.PERatio),
      pegRatio: parseFloat(overview.PEGRatio),
      psRatio: parseFloat(overview.PriceToSalesRatioTTM),
      eps: parseFloat(overview.EPS),
      dividendYield: parseFloat(overview.DividendYield),
      payoutRatio: parseFloat(overview.PayoutRatio),
      businessSummary: overview.Description,
      priceHistory: sortedDates.slice(0, 365 * 5).map(date => ({
        date: date,
        price: parseFloat(dailyData[date]['4. close'])
      })),
      financials: {
        incomeStatement: formatFinancialStatement(incomeData),
        balanceSheet: formatFinancialStatement(balanceData),
        cashFlow: formatFinancialStatement(cashflowData),
      },
      ratios: [],
      dividends: Object.entries(dailyData)
        .filter(([_, data]: [string, any]) => parseFloat(data['7. dividend amount']) > 0)
        .map(([date, data]: [string, any]) => ({
            date: date,
            dividend: parseFloat(data['7. dividend amount'])
        })).slice(0, 4),
    };

    return stock;
  } catch (error) {
    console.error(`Error fetching data for ${ticker}:`, error);
    return null;
  }
}

export async function searchStocks(query: string): Promise<StockSearchResult[]> {
    if (!query) return [];

    const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
    if (!apiKey) {
      console.error("ALPHA_VANTAGE_API_KEY is not set.");
      return [];
    }
    
    try {
        const response = await fetch(`https://www.alphavantage.co/query?function=SYMBOL_SEARCH&keywords=${query}&apikey=${apiKey}`);
        const data = await response.json() as any;
        
        let apiNote = data['Note'] || data['Information'];
        if (apiNote) {
            console.error("Alpha Vantage API Error (Search):", apiNote);
            return [];
        }
        
        if (!data.bestMatches || data.bestMatches.length === 0) {
            return [];
        }

        const searchResults: StockSearchResult[] = data.bestMatches
            .map((match: any) => ({
                ticker: match['1. symbol'],
                companyName: match['2. name'],
            }))
            .filter((match: StockSearchResult) => !match.ticker.includes('.')); // Filter out non-stocks like ETFs

        return searchResults;

    } catch (error) {
        console.error('Error searching stocks:', error);
        return [];
    }
}

export async function getAndCacheStockData(ticker: string): Promise<Stock | null> {
    try {
        const stockData = await fetchStockData(ticker);
        return stockData;
    } catch (error) {
        console.error(`Error in getAndCacheStockData for ${ticker}:`, error);
        return null;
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
            console.error('Alpha Vantage News API Error:', apiNote);
            return { success: false, error: 'ไม่สามารถดึงข้อมูลข่าวได้เนื่องจากข้อจำกัดของ API' };
        }

        if(data.feed && Array.isArray(data.feed)) {
            return { success: true, articles: data.feed.slice(0, 10) };
        }
        return { success: true, articles: [] };
    } catch (error) {
        console.error('Error fetching news:', error);
        return { success: false, error: 'Failed to fetch news.' };
    }
}
