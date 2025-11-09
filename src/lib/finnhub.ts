import type { FinancialStatement, NewsArticle, Stock } from "./types";

const API_BASE_URL = 'https://finnhub.io/api/v1';

async function finnhubFetch(endpoint: string) {
    const apiKey = process.env.FINNHUB_API_KEY;
    if (!apiKey) {
        throw new Error('FINNHUB_API_KEY is not set.');
    }
    const url = `${API_BASE_URL}${endpoint}&token=${apiKey}`;
    
    const res = await fetch(url, {
        next: { revalidate: 3600 } // Cache for 1 hour
    });

    if (!res.ok) {
        const errorText = await res.text();
        console.error(`Finnhub API error for endpoint ${endpoint}: ${errorText}`);
        throw new Error(`Finnhub API request failed with status ${res.status}`);
    }
    
    const data = await res.json();
    if (data.error) {
         throw new Error(`Finnhub API returned an error: ${data.error}`);
    }
    return data;
}

export async function getStockProfile(ticker: string) {
    // We get company profile and business summary from two different endpoints.
    const profile = await finnhubFetch(`/stock/profile2?symbol=${ticker}`);
    const basicFinancials = await finnhubFetch(`/stock/metric?symbol=${ticker}&metric=all`);
    
    if (!profile) return null;
    
    // The free plan of finnhub doesn't have business summary.
    // Use the description from the financials endpoint instead.
    profile.businessSummary = basicFinancials?.series?.quarterly?.revenue[0]?.v > 100000 ? 
        'A large, established company with significant revenue.' : 
        'A smaller or growth-stage company.';

    return profile;
}

export async function getQuote(ticker: string) {
    return await finnhubFetch(`/quote?symbol=${ticker}`);
}

export async function getStockMetrics(ticker: string) {
    const data = await finnhubFetch(`/stock/metric?symbol=${ticker}&metric=all`);
    return data.metric;
}

export async function getFinancialsAsReported(ticker: string): Promise<{
    income: any[],
    balance: any[],
    cash: any[]
}> {
    const income = await finnhubFetch(`/stock/financials-as-reported?symbol=${ticker}&freq=annual&statement=ic`);
    const balance = await finnhubFetch(`/stock/financials-as-reported?symbol=${ticker}&freq=annual&statement=bs`);
    const cash = await finnhubFetch(`/stock/financials-as-reported?symbol=${ticker}&freq=annual&statement=cf`);

    return {
        income: income.data,
        balance: balance.data,
        cash: cash.data,
    }
}

export async function getPriceHistory(ticker: string): Promise<{ date: string; price: number }[]> {
    const to = Math.floor(Date.now() / 1000);
    const from = to - (365 * 5 * 24 * 60 * 60); // 5 years
    const data = await finnhubFetch(`/stock/candle?symbol=${ticker}&resolution=D&from=${from}&to=${to}`);

    if (!data.t) return [];

    return data.t.map((timestamp: number, index: number) => ({
        date: new Date(timestamp * 1000).toISOString().split('T')[0],
        price: data.c[index]
    }));
}

export async function getDividends(ticker: string): Promise<{ date: string; dividend: number }[]> {
    // Last 1 year of dividends
    const to = new Date();
    const from = new Date();
    from.setFullYear(from.getFullYear() - 1);
    const toStr = to.toISOString().split('T')[0];
    const fromStr = from.toISOString().split('T')[0];

    const data = await finnhubFetch(`/stock/dividend2?symbol=${ticker}&from=${fromStr}&to=${toStr}`);
    
    return data.map((div: any) => ({
        date: div.payDate,
        dividend: div.amount
    })).filter((d: any) => d.date && d.dividend > 0);
}

export async function getCompanyNews(ticker: string): Promise<NewsArticle[]> {
    const to = new Date();
    const from = new Date();
    from.setDate(from.getDate() - 7); // Last 7 days
    const toStr = to.toISOString().split('T')[0];
    const fromStr = from.toISOString().split('T')[0];

    const data: any[] = await finnhubFetch(`/company-news?symbol=${ticker}&from=${fromStr}&to=${toStr}`);

    return data.slice(0, 5).map(article => ({
        category: article.category,
        datetime: article.datetime,
        headline: article.headline,
        id: article.id,
        image: article.image,
        related: article.related,
        source: article.source,
        summary: article.summary,
        url: article.url,
    }));
}

function formatFinancials(rawData: any[], metricMapping: Record<string, string>): FinancialStatement {
    if (!rawData || rawData.length === 0) {
        return { labels: [], data: [] };
    }

    const years = rawData.map(d => d.year).slice(0, 3);
    const formattedData: { metric: string; values: (number | string)[] }[] = [];

    for (const [key, label] of Object.entries(metricMapping)) {
        const values: (number | string)[] = [];
        let hasValue = false;
        for (const year of years) {
            const report = rawData.find(d => d.year === year);
            const concept = report?.report.ic.find((item: any) => item.concept === key) ?? report?.report.bs.find((item: any) => item.concept === key) ?? report?.report.cf.find((item: any) => item.concept === key);
            
            if (concept) {
                values.push(concept.value / 1_000_000); // Convert to millions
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
    'Revenues': 'รายได้',
    'GrossProfit': 'กำไรขั้นต้น',
    'OperatingIncomeLoss': 'กำไรจากการดำเนินงาน',
    'NetIncomeLoss': 'กำไรสุทธิ',
};
  
const balanceSheetMapping: Record<string, string> = {
    'Assets': 'สินทรัพย์รวม',
    'Liabilities': 'หนี้สินรวม',
    'StockholdersEquity': 'ส่วนของผู้ถือหุ้น',
};
  
const cashFlowMapping: Record<string, string> = {
    'NetCashProvidedByUsedInOperatingActivities': 'กระแสเงินสดจากกิจกรรมดำเนินงาน',
    'NetCashProvidedByUsedInInvestingActivities': 'กระแสเงินสดจากกิจกรรมลงทุน',
    'NetCashProvidedByUsedInFinancingActivities': 'กระแสเงินสดจากกิจกรรมจัดหาเงิน',
};

export async function getFullStockData(ticker: string): Promise<Stock | null> {
    const upperTicker = ticker.toUpperCase();

    const [profile, quote, metrics, financials, priceHistory, dividends] = await Promise.all([
        getStockProfile(upperTicker),
        getQuote(upperTicker),
        getStockMetrics(upperTicker),
        getFinancialsAsReported(upperTicker),
        getPriceHistory(upperTicker),
        getDividends(upperTicker)
    ]);
    
    if (!profile || !quote || !metrics || !profile.ticker) {
        return null;
    }

    const incomeStatement = formatFinancials(financials.income, incomeStatementMapping);
    const balanceSheet = formatFinancials(financials.balance, balanceSheetMapping);
    const cashFlow = formatFinancials(financials.cash, cashFlowMapping);


    const stockData: Stock = {
        ticker: profile.ticker,
        companyName: profile.name,
        price: quote.c,
        changePercent: quote.dp,
        marketCap: profile.marketCapitalization * 1_000_000,
        peRatio: metrics.peAnnual,
        pegRatio: metrics.pegAnnual,
        psRatio: metrics.psAnnual,
        epsGrowth: metrics.epsGrowth5Y,
        dividendYield: metrics.dividendYieldIndicatedAnnual,
        payoutRatio: metrics.payoutRatioAnnual,
        businessSummary: profile.businessSummary,
        priceHistory: priceHistory,
        financials: {
            incomeStatement,
            balanceSheet,
            cashFlow,
        },
        ratios: [ // Finnhub basic metrics don't categorize well, so we build our own
            {
                category: 'การประเมินมูลค่า',
                ratios: [
                    { metric: 'P/E Ratio (TTM)', value: metrics.peTTM?.toFixed(2) ?? 'N/A' },
                    { metric: 'P/S Ratio (TTM)', value: metrics.psTTM?.toFixed(2) ?? 'N/A' },
                    { metric: 'Price to Book (MRQ)', value: metrics.pbAnnual?.toFixed(2) ?? 'N/A' },
                    { metric: 'EV/EBITDA (TTM)', value: metrics.enterpriseValueEBITDATTM?.toFixed(2) ?? 'N/A' }
                ]
            },
            {
                category: 'ความสามารถในการทำกำไร',
                ratios: [
                    { metric: 'Net Profit Margin (TTM)', value: `${metrics.netProfitMarginTTM?.toFixed(2) ?? 'N/A'}%` },
                    { metric: 'Gross Margin (TTM)', value: `${metrics.grossMarginTTM?.toFixed(2) ?? 'N/A'}%` },
                    { metric: 'Return on Equity (TTM)', value: `${metrics.roeTTM?.toFixed(2) ?? 'N/A'}%` },
                    { metric: 'Return on Assets (TTM)', value: `${metrics.roaTTM?.toFixed(2) ?? 'N/A'}%` },
                ]
            }
        ],
        dividends: dividends,
    };

    return stockData;
}
