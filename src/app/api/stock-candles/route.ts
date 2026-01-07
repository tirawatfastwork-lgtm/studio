
import { type NextRequest, NextResponse } from 'next/server';

const API_KEY = process.env.FINNHUB_API_KEY || 'd06vm9hr01qg26sahhngd06vm9hr01qg26sahho0';
const FINNHUB_API_URL = 'https://finnhub.io/api/v1/stock/candle';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const ticker = searchParams.get('ticker');

  if (!ticker) {
    return NextResponse.json({ error: 'Ticker symbol is required' }, { status: 400 });
  }

  // Calculate timestamps for the last year
  const to = Math.floor(Date.now() / 1000);
  const from = to - (365 * 24 * 60 * 60); // 1 year ago

  const finnhubUrl = `${FINNHUB_API_URL}?symbol=${ticker.toUpperCase()}&resolution=D&from=${from}&to=${to}&token=${API_KEY}`;

  try {
    const response = await fetch(finnhubUrl, {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[API - STOCK_CANDLES] Finnhub API error response for ${ticker}:`, errorText);
      throw new Error(`Finnhub API request failed with status: ${response.status}`);
    }

    const data = await response.json();

    // Finnhub can return a "no_data" status. Handle this gracefully.
    if (data.s !== 'ok' || !data.t || data.t.length === 0) {
       return NextResponse.json(
        { error: `No chart data found for ticker: ${ticker}` },
        { status: 404 }
      );
    }
    
    // Map Finnhub's response to a more friendly format
    const mappedData = data.t.map((timestamp: number, index: number) => ({
      date: new Date(timestamp * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' }),
      price: data.c[index],
    }));

    return NextResponse.json(mappedData, { status: 200 });

  } catch (error) {
    console.error(`[API - STOCK_CANDLES] Error fetching data for ${ticker}:`, error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      { error: 'Failed to fetch stock candle data', details: errorMessage },
      { status: 500 }
    );
  }
}
