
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
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, setDoc } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';


// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function fetchFromAlphaVantage(params: URLSearchParams) {
    const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
    if (!apiKey) {
      throw new Error('Alpha Vantage API key is not configured.');
    }
    params.append('apikey', apiKey);
    const response = await fetch(`https://www.alphavantage.co/query?${params.toString()}`);
    const data = await response.json() as any;

    const apiNote = data['Note'] || data['Information'];
    if (apiNote) {
        // Throw an error with the specific API message for better debugging.
        throw new Error(`API call limit reached or credential error: ${apiNote}`);
    }
    
    return data;
}


async function fetchStockData(ticker: string): Promise<Omit<Stock, 'ticker'> | null> {
    try {
        const overviewParams = new URLSearchParams({ function: 'OVERVIEW', symbol: ticker });
        const overview = await fetchFromAlphaVantage(overviewParams);
        
        // After the API call, check if the response is empty or lacks the essential 'Symbol' key.
        // An empty object {} is a common response for an invalid ticker.
        if (!overview || Object.keys(overview).length === 0 || !overview.Symbol) {
             console.error(`Invalid or no data returned from OVERVIEW for ${ticker}`);
             return null;
        }

        await delay(15000); // Delay between API calls

        const timeSeriesParams = new URLSearchParams({ function: 'TIME_SERIES_DAILY_ADJUSTED', symbol: ticker, outputsize: 'full' });
        const timeSeries = await fetchFromAlphaVantage(timeSeriesParams);
        
        await delay(15000); // Delay between API calls

        const incomeParams = new URLSearchParams({ function: 'INCOME_STATEMENT', symbol: ticker });
        const incomeStatement = await fetchFromAlphaVantage(incomeParams);

        await delay(15000); // Delay between API calls

        const balanceParams = new URLSearchParams({ function: 'BALANCE_SHEET', symbol: ticker });
        const balanceSheet = await fetchFromAlphaVantage(balanceParams);

        await delay(15000); // Delay between API calls

        const cashFlowParams = new URLSearchParams({ function: 'CASH_FLOW', symbol: ticker });
        const cashFlow = await fetchFromAlphaVantage(cashFlowParams);

        // Process Time Series Data
        const dailyData = timeSeries['Time Series (Daily)'];
        if (!dailyData) {
            console.error(`No 'Time Series (Daily)' data for ${ticker}`);
            return null;
        }
        const dates = Object.keys(dailyData).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
        const latestDate = dates[0];
        const previousDate = dates[1];

        if (!latestDate || !previousDate) {
             console.error(`Not enough daily data to calculate change for ${ticker}`);
            return null;
        }

        const latestPrice = parseFloat(dailyData[latestDate]['4. close']);
        const previousPrice = parseFloat(dailyData[previousDate]['4. close']);
        const changePercent = ((latestPrice - previousPrice) / previousPrice) * 100;

        const priceHistory = dates.map(date => ({
            date: date,
            price: parseFloat(dailyData[date]['4. close']),
        }));

        const transformFinancials = (data: any, type: string) => {
            if (!data || !data.annualReports || data.annualReports.length === 0) return { labels: [], data: [] };
            const labels = data.annualReports.map((r: any) => r.fiscalDateEnding.substring(0, 4)).slice(0, 5).reverse();
            const reportData = data.annualReports[0]; // Use the latest report for metric names
            const metrics = Object.keys(reportData).filter(key => key !== 'fiscalDateEnding' && reportData[key] !== 'None');
            
            const financialData = metrics.map(metric => {
                const values = data.annualReports.map((r: any) => {
                    const val = parseFloat(r[metric]);
                    return isNaN(val) ? '-' : val / 1_000_000;
                }).slice(0, 5).reverse();
                return { metric, values };
            });

            return { labels, data: financialData };
        };
        
        const getRatios = (overviewData: any) => {
            const valuation = {
                category: "Valuation Ratios",
                ratios: [
                    { metric: 'P/E Ratio', value: overviewData.PERatio !== 'None' ? parseFloat(overviewData.PERatio).toFixed(2) : 'N/A' },
                    { metric: 'PEG Ratio', value: overviewData.PEGRatio !== 'None' ? parseFloat(overviewData.PEGRatio).toFixed(2) : 'N/A' },
                    { metric: 'P/B Ratio', value: overviewData.PriceToBookRatio !== 'None' ? parseFloat(overviewData.PriceToBookRatio).toFixed(2) : 'N/A' },
                    { metric: 'P/S Ratio', value: overviewData.PriceToSalesRatioTTM !== 'None' ? parseFloat(overviewData.PriceToSalesRatioTTM).toFixed(2) : 'N/A' },
                    { metric: 'EV/Revenue', value: overviewData.EVToRevenue !== 'None' ? parseFloat(overviewData.EVToRevenue).toFixed(2) : 'N/A' },
                    { metric: 'EV/EBITDA', value: overviewData.EVToEBITDA !== 'None' ? parseFloat(overviewData.EVToEBITDA).toFixed(2) : 'N/A' },
                ]
            };
            const profitability = {
                category: "Profitability Ratios",
                ratios: [
                     { metric: 'Profit Margin', value: overviewData.ProfitMargin !== 'None' ? (parseFloat(overviewData.ProfitMargin) * 100).toFixed(2) + '%' : 'N/A' },
                     { metric: 'Operating Margin', value: overviewData.OperatingMarginTTM !== 'None' ? (parseFloat(overviewData.OperatingMarginTTM) * 100).toFixed(2) + '%' : 'N/A' },
                     { metric: 'ROA', value: overviewData.ReturnOnAssetsTTM !== 'None' ? (parseFloat(overviewData.ReturnOnAssetsTTM) * 100).toFixed(2) + '%' : 'N/A' },
                     { metric: 'ROE', value: overviewData.ReturnOnEquityTTM !== 'None' ? (parseFloat(overviewData.ReturnOnEquityTTM) * 100).toFixed(2) + '%' : 'N/A' },
                ]
            };
             const dividends = {
                category: "Dividend Information",
                ratios: [
                     { metric: 'Dividend Yield', value: overviewData.DividendYield !== 'None' ? (parseFloat(overviewData.DividendYield) * 100).toFixed(2) + '%' : 'N/A' },
                     { metric: 'Dividend Per Share', value: overviewData.DividendPerShare !== 'None' ? '$' + parseFloat(overviewData.DividendPerShare).toFixed(2) : 'N/A' },
                     { metric: 'Payout Ratio', value: overviewData.PayoutRatio !== 'None' ? (parseFloat(overviewData.PayoutRatio) * 100).toFixed(2) + '%' : 'N/A' },
                     { metric: 'Ex-Dividend Date', value: overviewData.ExDividendDate !== 'None' ? overviewData.ExDividendDate : 'N/A' },
                ]
            };

            return [valuation, profitability, dividends].filter(cat => cat.ratios.some(r => r.value !== 'N/A'));
        };
        
        const getDividendsHistory = (timeSeriesData: any) => {
            const dividends: { date: string, dividend: number }[] = [];
            for (const date in timeSeriesData) {
                if (timeSeriesData[date]['7. dividend amount'] && parseFloat(timeSeriesData[date]['7. dividend amount']) > 0) {
                    dividends.push({
                        date: date,
                        dividend: parseFloat(timeSeriesData[date]['7. dividend amount'])
                    });
                }
            }
            // get last 1 year
            const oneYearAgo = new Date();
            oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
            return dividends.filter(d => new Date(d.date) > oneYearAgo);
        };


        const stockData: Omit<Stock, 'ticker'> = {
            companyName: overview.Name,
            price: latestPrice,
            changePercent: changePercent,
            marketCap: parseFloat(overview.MarketCapitalization),
            peRatio: overview.PERatio !== 'None' ? parseFloat(overview.PERatio) : null,
            pegRatio: overview.PEGRatio !== 'None' ? parseFloat(overview.PEGRatio) : null,
            psRatio: overview.PriceToSalesRatioTTM !== 'None' ? parseFloat(overview.PriceToSalesRatioTTM) : null,
            eps: overview.EPS !== 'None' ? parseFloat(overview.EPS) : null,
            dividendYield: overview.DividendYield !== 'None' ? parseFloat(overview.DividendYield) : 0,
            payoutRatio: overview.PayoutRatio !== 'None' ? parseFloat(overview.PayoutRatio) : null,
            businessSummary: overview.Description,
            priceHistory,
            financials: {
                incomeStatement: transformFinancials(incomeStatement, 'Income Statement'),
                balanceSheet: transformFinancials(balanceSheet, 'Balance Sheet'),
                cashFlow: transformFinancials(cashFlow, 'Cash Flow'),
            },
            ratios: getRatios(overview),
            dividends: getDividendsHistory(dailyData)
        };
        
        return stockData;

    } catch (error) {
        console.error(`Failed to fetch full stock data for ${ticker}:`, error);
        // Re-throw the error so it can be caught by seedStockData and displayed to the user.
        throw error;
    }
}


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


export async function seedStockData(ticker: string): Promise<{ success: boolean, error?: string }> {
  try {
    const stockData = await fetchStockData(ticker);

    if (stockData) {
      const stockDocRef = doc(db, 'stocks', ticker.toUpperCase());
      await setDoc(stockDocRef, { ticker: ticker.toUpperCase(), ...stockData });
      return { success: true };
    } else {
      // This is now more likely to be a genuine "not found" case.
      throw new Error(`No data returned from fetchStockData for ${ticker}. The ticker might be invalid or delisted.`);
    }
  } catch (error: any) {
    console.error(`Failed to seed ${ticker}:`, error);
    // Return the specific error message from the caught error.
    return { success: false, error: `Failed to seed ${ticker}: ${error.message}` };
  }
}
