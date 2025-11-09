import type { FinancialStatement, NewsArticle, Stock } from "./types";

const API_BASE_URL = 'https://www.alphavantage.co/query';

// A simple in-memory cache to avoid hitting API rate limits during development
const cache = new Map<string, { data: any, timestamp: number }>();
const CACHE_TTL = 1000 * 60 * 5; // 5 minutes

async function alphaVantageFetch(params: Record<string, string>) {
    const apiKey = process.env.ALPHAVANTAGE_API_KEY;
    if (!apiKey) {
        throw new Error('ALPHAVANTAGE_API_KEY is not set.');
    }

    const queryParams = new URLSearchParams({
        apikey: apiKey,
        ...params,
    });
    
    const url = `${API_BASE_URL}?${queryParams.toString()}`;
    
    const cachedEntry = cache.get(url);
    if (cachedEntry && (Date.now() - cachedEntry.timestamp < CACHE_TTL)) {
        return cachedEntry.data;
    }

    // AlphaVantage free tier is limited to 25 requests per day.
    // Add a delay to avoid hitting the limit too quickly.
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    const res = await fetch(url, {
        next: { revalidate: 3600 } // Revalidate every hour
    });

    if (!res.ok) {
        const errorText = await res.text();
        console.error(`AlphaVantage API error for url ${url}: ${errorText}`);
        throw new Error(`AlphaVantage API request failed with status ${res.status}`);
    }
    
    const data = await res.json();
    if (data.Information || data['Error Message']) {
        const errorMessage = data.Information || data['Error Message']
        console.error(`AlphaVantage API returned an info/error: ${errorMessage}`);
        // This is often due to rate limiting
        throw new Error(`AlphaVantage API limit likely reached: ${errorMessage}`);
    }

    cache.set(url, { data, timestamp: Date.now() });

    return data;
}

export async function searchStocks(query: string): Promise<{ ticker: string, companyName: string }[]> {
    const data = await alphaVantageFetch({
        function: 'SYMBOL_SEARCH',
        keywords: query
    });

    if (!data.bestMatches) {
        return [];
    }

    return data.bestMatches.map((match: any) => ({
        ticker: match['1. symbol'],
        companyName: match['2. name']
    })).filter((item: any) => !item.ticker.includes('.')); // Filter out non-common stocks
}

export async function getQuote(ticker: string): Promise<{ price: number, changePercent: number } | null> {
    const data = await alphaVantageFetch({
        function: 'GLOBAL_QUOTE',
        symbol: ticker
    });
    const quote = data['Global Quote'];
    if (!quote || Object.keys(quote).length === 0) return null;

    return {
        price: parseFloat(quote['05. price']),
        changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
    };
}

export async function getStockMetrics(ticker: string) {
    const data = await alphaVantageFetch({
        function: 'OVERVIEW',
        symbol: ticker
    });
    return data;
}

export async function getPriceHistory(ticker: string): Promise<{ date: string; price: number }[]> {
    const data = await alphaVantageFetch({
        function: 'TIME_SERIES_DAILY_ADJUSTED',
        symbol: ticker,
        outputsize: 'full' // Get up to 20+ years of data
    });

    const timeSeries = data['Time Series (Daily)'];
    if (!timeSeries) return [];

    return Object.entries(timeSeries)
      .map(([date, values]: [string, any]) => ({
        date,
        price: parseFloat(values['4. close'])
      }))
      .slice(0, 365 * 5); // Limit to last 5 years
}

export async function getCompanyNews(ticker: string): Promise<NewsArticle[]> {
    const data = await alphaVantageFetch({
        function: 'NEWS_SENTIMENT',
        tickers: ticker,
        limit: '10' // get 10 latest articles
    });

    if (!data.feed) return [];
    return data.feed as NewsArticle[];
}

async function getIncomeStatement(ticker: string): Promise<any> {
    return alphaVantageFetch({
        function: 'INCOME_STATEMENT',
        symbol: ticker,
    });
}
async function getBalanceSheet(ticker: string): Promise<any> {
     return alphaVantageFetch({
        function: 'BALANCE_SHEET',
        symbol: ticker,
    });
}
async function getCashFlow(ticker: string): Promise<any> {
     return alphaVantageFetch({
        function: 'CASH_FLOW',
        symbol: ticker,
    });
}

function formatFinancials(rawData: any[] | null, metricMapping: Record<string, string>): FinancialStatement {
    if (!rawData || rawData.length === 0) {
        return { labels: [], data: [] };
    }

    const years = rawData.map(d => new Date(d.fiscalDateEnding).getFullYear()).slice(0, 5);
    const formattedData: { metric: string; values: (number | string)[] }[] = [];

    for (const [key, label] of Object.entries(metricMapping)) {
        const values: (number | string)[] = [];
        let hasValue = false;
        for (const report of rawData.slice(0, 5)) {
            const value = report[key];
            if (value && value !== 'None') {
                values.push(parseFloat(value) / 1_000_000); // Convert to millions
                hasValue = true;
            } else {
                values.push('N/A');
            }
        }
        if (hasValue) {
            formattedData.push({ metric: label, values });
        }
    }

    return {
        labels: years.map(String),
        data: formattedData
    };
}

const incomeStatementMapping: Record<string, string> = {
    'totalRevenue': 'รายได้รวม',
    'grossProfit': 'กำไรขั้นต้น',
    'operatingIncome': 'กำไรจากการดำเนินงาน',
    'netIncome': 'กำไรสุทธิ',
};
  
const balanceSheetMapping: Record<string, string> = {
    'totalAssets': 'สินทรัพย์รวม',
    'totalLiabilities': 'หนี้สินรวม',
    'totalShareholderEquity': 'ส่วนของผู้ถือหุ้น',
};
  
const cashFlowMapping: Record<string, string> = {
    'operatingCashflow': 'กระแสเงินสดจากกิจกรรมดำเนินงาน',
    'cashflowFromInvestment': 'กระแสเงินสดจากกิจกรรมลงทุน',
    'cashflowFromFinancing': 'กระแสเงินสดจากกิจกรรมจัดหาเงิน',
};


export async function getFullStockData(ticker: string): Promise<Stock | null> {
    const upperTicker = ticker.toUpperCase();

    const [metrics, quote, priceHistory, incomeData, balanceData, cashData, newsData] = await Promise.all([
        getStockMetrics(upperTicker),
        getQuote(upperTicker),
        getPriceHistory(upperTicker),
        getIncomeStatement(upperTicker),
        getBalanceSheet(upperTicker),
        getCashFlow(upperTicker),
        getCompanyNews(upperTicker),
    ]);
    
    if (!metrics || !quote || !metrics.Symbol) {
        return null;
    }

    const incomeStatement = formatFinancials(incomeData?.annualReports, incomeStatementMapping);
    const balanceSheet = formatFinancials(balanceData?.annualReports, balanceSheetMapping);
    const cashFlow = formatFinancials(cashData?.annualReports, cashFlowMapping);
    
    const dividendData = metrics.DividendDate && metrics.DividendPerShare ? 
        [{ date: metrics.DividendDate, dividend: parseFloat(metrics.DividendPerShare) }] : [];

    const stockData: Stock = {
        ticker: metrics.Symbol,
        companyName: metrics.Name,
        price: quote.price,
        changePercent: quote.changePercent,
        marketCap: parseFloat(metrics.MarketCapitalization),
        peRatio: parseFloat(metrics.PERatio) || null,
        pegRatio: parseFloat(metrics.PEGRatio) || null,
        psRatio: parseFloat(metrics.PriceToSalesRatioTTM) || null,
        eps: parseFloat(metrics.EPS) || null,
        dividendYield: parseFloat(metrics.DividendYield) * 100,
        payoutRatio: parseFloat(metrics.PayoutRatio) || null,
        businessSummary: metrics.Description,
        priceHistory: priceHistory.reverse(), // reverse to have oldest date first
        financials: {
            incomeStatement,
            balanceSheet,
            cashFlow,
        },
        ratios: [ 
            {
                category: 'การประเมินมูลค่า',
                ratios: [
                    { metric: 'P/E Ratio (TTM)', value: metrics.PERatio },
                    { metric: 'P/S Ratio (TTM)', value: metrics.PriceToSalesRatioTTM },
                    { metric: 'Price to Book (TTM)', value: metrics.PriceToBookRatio },
                    { metric: 'EV/Revenue (TTM)', value: metrics.EVToRevenue },
                    { metric: 'EV/EBITDA (TTM)', value: metrics.EVToEBITDA },
                ]
            },
            {
                category: 'ความสามารถในการทำกำไร',
                ratios: [
                    { metric: 'Profit Margin', value: `${(parseFloat(metrics.ProfitMargin) * 100).toFixed(2)}%` },
                    { metric: 'Operating Margin (TTM)', value: `${(parseFloat(metrics.OperatingMarginTTM) * 100).toFixed(2)}%` },
                    { metric: 'Return on Equity (TTM)', value: `${(parseFloat(metrics.ReturnOnEquityTTM) * 100).toFixed(2)}%` },
                    { metric: 'Return on Assets (TTM)', value: `${(parseFloat(metrics.ReturnOnAssetsTTM) * 100).toFixed(2)}%` },
                ]
            }
        ],
        dividends: dividendData,
    };

    return stockData;
}
