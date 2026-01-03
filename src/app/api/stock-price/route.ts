import { type NextRequest, NextResponse } from 'next/server';

// NOTE: Replace this placeholder with your actual Finnhub API key.
// It's recommended to use environment variables for this in a real application.
const API_KEY = 'd06vm9hr01qg26sahhngd06vm9hr01qg26sahho0';
const FINNHUB_API_URL = 'https://finnhub.io/api/v1/quote';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const ticker = searchParams.get('ticker');

  // 1. Validate ticker parameter
  if (!ticker) {
    return NextResponse.json(
      { error: 'Ticker symbol is required' },
      { status: 400 }
    );
  }

  const finnhubUrl = `${FINNHUB_API_URL}?symbol=${ticker.toUpperCase()}&token=${API_KEY}`;

  try {
    // 2. Fetch data from Finnhub with caching
    const response = await fetch(finnhubUrl, {
      next: { revalidate: 60 }, // Cache the response for 60 seconds
    });

    if (!response.ok) {
      throw new Error(`Finnhub API request failed with status: ${response.status}`);
    }

    const data = await response.json();

    // Handle Finnhub's "no data" response
    if (data.c === 0 && data.d === null) {
       return NextResponse.json(
        { error: `No data found for ticker: ${ticker}` },
        { status: 404 }
      );
    }
    
    // 3. Map Finnhub's cryptic keys to a readable format
    const mappedData = {
      price: data.c,
      change: data.d,
      changePercent: data.dp,
    };

    return NextResponse.json(mappedData, { status: 200 });

  } catch (error) {
    // 4. Handle any errors during the fetch process
    console.error(`[API - STOCK_PRICE] Error fetching data for ${ticker}:`, error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      { error: 'Failed to fetch stock price', details: errorMessage },
      { status: 500 }
    );
  }
}
