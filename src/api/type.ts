import type { TypeString } from '@/lib/util.lib';

export interface ProductQuery {
    id?: number;
    code?: string;
    name?: string;
}


export interface EastmoneyQuery {
    code?: string;
    exchange?: string;
    invalid?: boolean;
}

export interface TipQuery {
    userId?: number;
}

export type FavorQuery = TipQuery;

export type HoldQuery = TipQuery;

export interface QuoteQuery {
    productId?: number;
    startDate?: string;
    endDate?: string;
    limit?: number;
}

export interface LocalQuery {
  userId?: number;
  limit?: number;
}

export type UpdateQuotePeriodType = TypeString<'DAILY' | 'HOURLY' | 'WEEKLY' | 'MONTHLY'> | undefined;

export interface UpdateQuoteData {
  startTime?: string,
  endTime?: string,
  limit?: number,
  period?: UpdateQuotePeriodType,
}
