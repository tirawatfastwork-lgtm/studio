
// This represents the Firestore document structure for a stock.
export type Stock = {
  id?: string; // Firestore document ID, which is the ticker
  ticker: string;
  companyName: string;
  businessSummary: string;
  data: StockData; // The nested data object
};

// This represents the nested data structure within the Firestore document.
export type StockData = {
  valuation?: {
    [key: string]: {
      [period: string]: number | string;
    };
  };
  forward_valuation?: {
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
  kpis?: {
    [key: string]: {
      [period: string]: number;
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
  time_published: string;
  summary: string;
  banner_image: string;
  source: string;
  authors: string[];
  overall_sentiment_label: string;
  ticker_sentiment: { ticker: string; sentiment_label: string }[];
};
