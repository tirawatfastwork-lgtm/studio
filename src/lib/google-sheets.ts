
'use server';

import type { Stock } from './types';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase/provider';

async function getDb() {
    // This is a server-side only function, so we can initialize a temporary
    // admin-like instance of firebase to fetch data.
    // In a real production app, you would use the Firebase Admin SDK.
    const { firestore } = initializeFirebase();
    return firestore;
}

export async function getStockFromSheet(ticker: string): Promise<Stock | null> {
  try {
    const db = await getDb();
    const docRef = doc(db, 'stocks', ticker.toUpperCase());
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data() as Stock;
    } else {
      console.log(`No document for ${ticker} in Firestore.`);
      return null;
    }
  } catch (error) {
    console.error(`Failed to get data for ${ticker} from Firestore:`, error);
    return null;
  }
}

export async function getAllStocksFromSheet(): Promise<Stock[]> {
    console.log('Fetching all stocks from Firestore is not yet implemented.');
    // In a real app, you would use getDocs(collection(db, 'stocks')) here.
    return [];
}
