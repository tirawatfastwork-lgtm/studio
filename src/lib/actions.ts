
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
    const data = await response.json();

    const apiNote = (data as any)['Note'] || (data as any)['Information'];
    if (apiNote) {
        console.warn(`Alpha Vantage API Note for params ${params.toString()}: ${apiNote}`);
        // Return the note so the caller can decide how to handle it (e.g., throw an error)
        return { apiNote };
    }
    
    return data;
}


async function fetchStockData(ticker: string): Promise<Omit<Stock, 'ticker'> | null> {
    try {
        console.log(`Fetching data for ${ticker}...`);

        const overviewParams = new URLSearchParams({ function: 'OVERVIEW', symbol: ticker });
        const overview = await fetchFromAlphaVantage(overviewParams) as any;
        if (overview.apiNote) throw new Error(`API limit reached or error fetching OVERVIEW for ${ticker}: ${overview.apiNote}`);
        if (!overview.Symbol) {
             console.error(`Error fetching OVERVIEW for ${ticker}: Data is empty or invalid.`);
             return null;
        }

        await delay(15000); 

        const timeSeriesParams = new URLSearchParams({ function: 'TIME_SERIES_DAILY_ADJUSTED', symbol: ticker, outputsize: 'full' });
        const timeSeries = await fetchFromAlphaVantage(timeSeriesParams) as any;
        if (timeSeries.apiNote) throw new Error(`API limit reached or error fetching TIME_SERIES for ${ticker}: ${timeSeries.apiNote}`);
        
        await delay(15000);

        const incomeParams = new URLSearchParams({ function: 'INCOME_STATEMENT', symbol: ticker });
        const incomeStatement = await fetchFromAlphaVantage(incomeParams) as any;
         if (incomeStatement.apiNote) throw new Error(`API limit reached or error fetching INCOME_STATEMENT for ${ticker}: ${incomeStatement.apiNote}`);

        await delay(15000);

        const balanceParams = new URLSearchParams({ function: 'BALANCE_SHEET', symbol: ticker });
        const balanceSheet = await fetchFromAlphaVantage(balanceParams) as any;
        if (balanceSheet.apiNote) throw new Error(`API limit reached or error fetching BALANCE_SHEET for ${ticker}: ${balanceSheet.apiNote}`);


        await delay(15000);

        const cashFlowParams = new URLSearchParams({ function: 'CASH_FLOW', symbol: ticker });
        const cashFlow = await fetchFromAlphaVantage(cashFlowParams) as any;
        if (cashFlow.apiNote) throw new Error(`API limit reached or error fetching CASH_FLOW for ${ticker}: ${cashFlow.apiNote}`);

        // Process Time Series Data
        const dailyData = timeSeries['Time Series (Daily)'];
        if (!dailyData) {
            console.error('Time Series (Daily) data is missing for', ticker);
            return null;
        }
        const dates = Object.keys(dailyData).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
        const latestDate = dates[0];
        const previousDate = dates[1];

        if (!latestDate || !previousDate) {
            console.error('Not enough historical data to calculate price change for', ticker);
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
        
        console.log(`Successfully fetched data for ${ticker}`);
        return stockData;

    } catch (error) {
        console.error(`Failed to fetch and process stock data for ${ticker}:`, error);
        return null;
    }
}


export async function searchStocks(query: string): Promise<StockSearchResult[]> {
    if (!query) return [];

    try {
        const stocksRef = collection(db, "stocks");
        const querySnapshot = await getDocs(stocksRef);
        
        if (querySnapshot.empty) {
            console.log("No stocks found in Firestore. Search is not possible yet.");
            return [];
        }

        const allStocks = querySnapshot.docs.map(doc => doc.data() as Stock);

        const upperCaseQuery = query.toUpperCase();

        const results = allStocks
            .filter(stock => 
                stock.ticker.toUpperCase().includes(upperCaseQuery) || 
                stock.companyName.toUpperCase().includes(upperCaseQuery)
            )
            .map(stock => ({
                ticker: stock.ticker,
                companyName: stock.companyName
            }));
            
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


export async function seedStockData(tickers: string[]): Promise<{ success: boolean, error?: string }> {
  for (const ticker of tickers) {
    try {
      console.log(`[SEED] Starting to fetch data for ${ticker}`);
      const stockData = await fetchStockData(ticker);

      if (stockData) {
        const stockDocRef = doc(db, 'stocks', ticker.toUpperCase());
        await setDoc(stockDocRef, { ticker: ticker.toUpperCase(), ...stockData });
        console.log(`[SEED] Successfully seeded data for ${ticker}`);
      } else {
        console.warn(`[SEED] No data returned for ${ticker}, skipping Firestore write.`);
      }

      // Add a delay between processing each ticker to be safe with API limits
      console.log('[SEED] Waiting before fetching next stock...');
      await delay(15000); 

    } catch (error: any) {
      console.error(`[SEED] An error occurred while seeding ${ticker}:`, error);
      // Decide if you want to stop the whole process or continue with the next ticker
      // For now, we'll just log and continue.
      // return { success: false, error: `Failed to seed ${ticker}: ${error.message}` };
    }
  }

  return { success: true };
}
