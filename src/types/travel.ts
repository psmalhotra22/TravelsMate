
export interface TravelRecord {
  id: string;
  date: string;
  from: string;
  to: string;
  purpose: string;
  distance: number;
  travelMode: string;
  notes: string;
  amount: number;
  eligibleAmount: number;
  createdAt: string;
}

export const TRAVEL_STORAGE_KEY = "travelmate_records_v1";
export const DEFAULT_RATE_PER_KM = 5;
export const DEFAULT_MONTHLY_LIMIT = 3000;
