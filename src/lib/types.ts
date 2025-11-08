export type Stock = {
  ticker: string;
  companyName: string;
  price: number;
  changePercent: number;
  marketCap: number;
  peRatio: number | null;
  pegRatio: number | null;
  psRatio: number | null;
  epsGrowth: number;
  dividendYield: number;
  payoutRatio: number;
  businessSummary: string;
  priceHistory: { date: string; price: number }[];
  financials: {
    incomeStatement: FinancialStatement;
    balanceSheet: FinancialStatement;
    cashFlow: FinancialStatement;
  };
  ratios: { category: string; ratios: { metric: string; value: string }[] }[];
  dividends: { date: string; dividend: number }[];
};

export type WatchlistItem = {
  ticker: string;
  companyName: string;
  price: number;
  changePercent: number;
  peRatio: number | null;
  pegRatio: number | null;
  psRatio: number | null;
  revenueGrowthYoY: number;
  netIncomeGrowthYoY: number;
};

export type FinancialStatement = {
  labels: string[];
  data: { metric: string; values: (number | string)[] }[];
};

export type StockSearchResult = {
  ticker: string;
  companyName: string;
};

export type NewsArticle = {
  title: string;
  description: string;
  url: string;
  source: {
    name: string;
  };
  publishedAt: string;
};
