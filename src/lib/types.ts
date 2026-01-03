export type Stock = {
  id?: string;
  ticker: string;
  companyName: string;
  data: StockData; 
};

export type StockData = {
  valuation?: {
    [key: string]: {
      [period: string]: number | string;
    };
  };
  financial_health?: {
    [key: string]: {
      [period: string]: number | string;
    };
  };
  margins?: {
    [key: string]: {
      [period:string]: number | string;
    }
  }
  incomestatement_annual?: {
    [key: string]: {
      [period: string]: number;
    };
  };
  dividends?: {
    [key: string]: {
      [period: string]: number | string;
    };
  };
  kpis?: {
    [key: string]: {
      [key: string]: number | string;
    };
  };
};

export type WatchlistItem = {
  id: string;
  ticker: string;
  addedAt: any;
};

export type StockSearchResult = {
  ticker: string;
  companyName: string;
};

export type NewsArticle = {
  title: string;
  url: string;
  publishedAt?: string;
  description?: string;
  source: {
    id: string | null;
    name: string;
  };
  content?: string;
};
