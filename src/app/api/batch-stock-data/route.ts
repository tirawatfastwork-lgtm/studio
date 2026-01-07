
import { type NextRequest, NextResponse } from 'next/server';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';
import type { Stock, StockData } from '@/lib/types';

// Initialize Firebase Admin
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const firestore = getFirestore(app);

// NOTE: Replace with your actual Finnhub API key from environment variables
const API_KEY = process.env.FINNHUB_API_KEY || 'd06vm9hr01qg26sahhngd06vm9hr01qg26sahho0';
const FINNHUB_API_URL = 'https://finnhub.io/api/v1/quote';

type EnrichedDataItem = {
  ticker: string;
  companyName: string;
  price: number;
  change: number;
  changePercent: number;
  pe: number | null;
  evSales: number | null;
  evEbitda: number | null;
  dividendYield: number | null;
  isLoading: boolean;
};


async function fetchStockDetails(ticker: string): Promise<EnrichedDataItem> {
    try {
      // Create promises for both API calls
      const pricePromise = fetch(`${FINNHUB_API_URL}?symbol=${ticker.toUpperCase()}&token=${API_KEY}`, { next: { revalidate: 60 } });
      const stockDocRef = doc(firestore, 'stocks', ticker.toUpperCase());
      const firestorePromise = getDoc(stockDocRef);

      // Await both promises in parallel
      const [priceRes, stockSnap] = await Promise.all([pricePromise, firestorePromise]);

      // Process price data
      if (!priceRes.ok) throw new Error(`Finnhub API error for ${ticker}: ${priceRes.status}`);
      const priceData = await priceRes.json();
      if (priceData.c === 0 && data.d === null) {
          throw new Error(`No price data found for ticker: ${ticker}`);
      }
      
      // Process Firestore data
      if (!stockSnap.exists()) throw new Error(`Stock data not found in DB for ${ticker}`);
      const stock = stockSnap.data() as Stock;
      const valuation = stock.data?.valuation;
      const dividends = stock.data?.dividends;

      return {
        ticker: stock.ticker,
        companyName: stock.companyName,
        price: priceData.c ?? 0,
        change: priceData.d ?? 0,
        changePercent: priceData.dp ?? 0,
        pe: (valuation?.['P/E']?.['LTM'] as number) ?? null,
        evSales: (valuation?.['EV/Sales']?.['LTM'] as number) ?? null,
        evEbitda: (valuation?.['EV/EBITDA']?.['LTM'] as number) ?? null,
        dividendYield: dividends?.['Dividend Yield']?.['LTM'] ? (dividends['Dividend Yield']['LTM'] as number) * 100 : null,
        isLoading: false,
      };
    } catch (error) {
      console.error(`[API - BATCH] Error fetching details for ${ticker}:`, error);
      // Return a structured error object for the specific ticker
      return {
        ticker,
        companyName: 'Error loading data',
        price: 0, change: 0, changePercent: 0, pe: null, evSales: null, evEbitda: null, dividendYield: null,
        isLoading: false,
      };
    }
}


export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tickers } = body;

    if (!Array.isArray(tickers) || tickers.length === 0) {
      return NextResponse.json({ error: 'An array of tickers is required' }, { status: 400 });
    }

    // Use Promise.allSettled to ensure all requests are processed, even if some fail
    const results = await Promise.allSettled(
        tickers.map(ticker => fetchStockDetails(ticker))
    );
    
    const enrichedData = results.map(result => {
        if (result.status === 'fulfilled') {
            return result.value;
        } else {
            // Log the error and potentially extract ticker if possible
            console.error("[API - BATCH] A promise was rejected:", result.reason);
            // We don't know which ticker failed here, so we can't return a specific error object for it.
            // The frontend will need to handle this gracefully.
            return null;
        }
    }).filter(item => item !== null); // Filter out any completely failed fetches

    return NextResponse.json(enrichedData, { status: 200 });

  } catch (error) {
    console.error('[API - BATCH] General error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      { error: 'Failed to process batch stock data', details: errorMessage },
      { status: 500 }
    );
  }
}
