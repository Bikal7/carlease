export interface Car {
  id: string;
  make: string;
  model: string;
  yearMade: number;
  yearBought: number;
  kmRun: number;
  purchasePrice: number;
  listingPrice: number;
  marketPrice?: number; // derived from listingPrice when loading from backend
  images: string[];
  sold: boolean;
  ownerId: string;
  description: string;
  listingTitle: string;
  marketAvailability: 'very common' | 'common' | 'rare' | 'very rare';
}

export interface User {
  id: string;
  name: string;
  email: string;
  token?: string;
}
