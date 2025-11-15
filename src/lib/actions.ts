'use server';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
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

if (getApps().length === 0) {
  initializeApp();
}
const db = getFirestore();

async function fetchStockData(ticker: string): Promise<Stock | null> {
  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
  if (!apiKey) {
    console.error("ALPHA_VANTAGE_API_KEY is not set.");
    return null;
  }

  try {
    const overviewPromise = fetch(`https://www.alphavantage.co/query?function=OVERVIEW&symbol=${ticker}&apikey=${apiKey}`);
    const timeSeriesPromise = fetch(`https://www.alphavantage.co/query?function=TIME_SERIES_DAILY_ADJUSTED&symbol=${ticker}&apikey=${apiKey}`);
    const incomePromise = fetch(`https://www.alphavantage.co/query?function=INCOME_STATEMENT&symbol=${ticker}&apikey=${apiKey}`);
    const balancePromise = fetch(`https://www.alphavantage.co/query?function=BALANCE_SHEET&symbol=${ticker}&apikey=${apiKey}`);
    const cashflowPromise = fetch(`https://www.alphavantage.co/query?function=CASH_FLOW&symbol=${ticker}&apikey=${apiKey}`);

    const [overviewRes, timeSeriesRes, incomeRes, balanceRes, cashflowRes] = await Promise.all([
      overviewPromise,
      timeSeriesPromise,
      incomePromise,
      balancePromise,
      cashflowPromise,
    ]);

    const [overview, timeSeries, incomeData, balanceData, cashflowData] = await Promise.all([
      overviewRes.json() as any,
      timeSeriesRes.json() as any,
      incomeRes.json() as any,
      balanceRes.json() as any,
      cashflowRes.json() as any,
    ]);

    if (overview['Note'] || timeSeries['Note'] || incomeData['Note'] || balanceData['Note'] || cashflowData['Note']) {
       console.error("API limit reached for Alpha Vantage.");
       // In a real app, you might want to throw an error that the client can handle.
       return null;
    }
    
    // Check if the overview has a symbol, indicating a valid response
    if (!overview.Symbol) {
      console.log(`No valid data found for ticker: ${ticker}`);
      return null;
    }
    
    const dailyData = timeSeries['Time Series (Daily)'];
    if (!dailyData) {
        console.log(`No time series data for ${ticker}`);
        return null;
    }

    const sortedDates = Object.keys(dailyData).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    const latestDate = sortedDates[0];
    const previousDate = sortedDates[1];
    
    if(!latestDate || !previousDate) return null;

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
            // Add other common mappings here
        };

        const data = Array.from(allMetrics).map(metricKey => {
            const displayName = metricDisplayNames[metricKey] || metricKey.replace(/([A-Z])/g, ' $1').trim();
            return {
                metric: displayName,
                values: reports.map((r: any) => {
                  const value = r[metricKey];
                  return value === 'None' || value === undefined ? '-' : parseFloat(value) / 1_000_000; // Convert to millions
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
      ratios: [], // This would need another API or complex calculation
      dividends: Object.entries(dailyData)
        .filter(([_, data]: [string, any]) => parseFloat(data['7. dividend amount']) > 0)
        .map(([date, data]: [string, any]) => ({
            date: date,
            dividend: parseFloat(data['7. dividend amount'])
        })).slice(0, 4), // Last 4 dividends for a year approx.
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
        
        if (data.Note) {
            console.error("API limit reached for Alpha Vantage search.");
            return [];
        }
        
        if (!data.bestMatches || data.bestMatches.length === 0) {
            return [];
        }

        const searchResults: StockSearchResult[] = data.bestMatches.map((match: any) => ({
            ticker: match['1. symbol'],
            companyName: match['2. name'],
        }));
        
        // Return results to the client immediately
        // And then asynchronously fetch and cache the data in Firestore
        
        // Fire-and-forget: No need to await this.
        (async () => {
          for (const result of searchResults) {
            try {
              const docRef = db.collection('stocks').doc(result.ticker);
              const doc = await docRef.get();
              if (!doc.exists) {
                const stockData = await fetchStockData(result.ticker);
                if (stockData) {
                  await docRef.set(stockData);
                  console.log(`Cached ${result.ticker} to Firestore.`);
                }
              }
            } catch (e) {
                console.error(`Error caching ${result.ticker}:`, e)
            }
          }
        })();

        return searchResults;

    } catch (error) {
        console.error('Error searching stocks:', error);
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
        if(data.feed) {
            return { success: true, articles: data.feed.slice(0, 10) };
        }
        return { success: true, articles: [] };
    } catch (error) {
        console.error('Error fetching news:', error);
        return { success: false, error: 'Failed to fetch news.' };
    }
}
