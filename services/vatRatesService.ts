import { VatRateData } from '../types';

const FAKE_API_URL = 'https://this-is-a-fake-api-url-that-will-fail.com/vat-rates.json';

const VAT_RATES_SEED: VatRateData[] = [
  {
    country_code: 'DE',
    country_name: 'Germany',
    currency: 'EUR',
    currency_symbol: '€',
    effective_date: '2024-01-01',
    rates: {
      standard: 19.0,
      reduced: [{ rate: 7.0, category: 'Food, books, cultural services' }],
      super_reduced: [],
      parking: null,
      zero: true,
      exempt_categories: ['financial services', 'education', 'healthcare'],
    },
    notes: 'A reduced rate of 7% applies to certain goods and services.',
  },
  {
    country_code: 'FR',
    country_name: 'France',
    currency: 'EUR',
    currency_symbol: '€',
    effective_date: '2024-01-01',
    rates: {
      standard: 20.0,
      reduced: [{ rate: 10.0, category: 'Restaurants, transport' }, { rate: 5.5, category: 'Food, books, energy'}],
      super_reduced: [{ rate: 2.1, category: 'Pharmaceuticals, newspapers' }],
      parking: 13,
      zero: true,
      exempt_categories: ['financial services', 'education', 'healthcare'],
    },
    notes: 'France has multiple reduced rates for different categories.',
  },
  {
    country_code: 'GB',
    country_name: 'United Kingdom',
    currency: 'GBP',
    currency_symbol: '£',
    effective_date: '2024-01-01',
    rates: {
      standard: 20.0,
      reduced: [{ rate: 5.0, category: 'Children\'s car seats, home energy' }],
      super_reduced: [],
      parking: null,
      zero: true,
      exempt_categories: ['financial services', 'education', 'healthcare', 'most food'],
    },
    notes: 'Many essential goods, including most food and children\'s clothing, are zero-rated.',
  },
  {
    country_code: 'ES',
    country_name: 'Spain',
    currency: 'EUR',
    currency_symbol: '€',
    effective_date: '2024-01-01',
    rates: {
      standard: 21.0,
      reduced: [{ rate: 10.0, category: 'Food, transport, hospitality' }],
      super_reduced: [{ rate: 4.0, category: 'Essential foods, pharmaceuticals' }],
      parking: null,
      zero: false,
      exempt_categories: ['financial services', 'education', 'healthcare'],
    },
    notes: 'Canary Islands, Ceuta, and Melilla have different indirect tax systems (IGIC/IPSI).',
  },
  {
    country_code: 'IT',
    country_name: 'Italy',
    currency: 'EUR',
    currency_symbol: '€',
    effective_date: '2024-01-01',
    rates: {
      standard: 22.0,
      reduced: [{ rate: 10.0, category: 'Hospitality, energy' }, { rate: 5.0, category: 'Social/health services' }],
      super_reduced: [{ rate: 4.0, category: 'Essential foods, books' }],
      parking: null,
      zero: true,
      exempt_categories: ['financial services', 'education', 'healthcare'],
    },
    notes: 'Italy applies various reduced rates depending on the product category.',
  },
  {
    country_code: 'US',
    country_name: 'United States',
    currency: 'USD',
    currency_symbol: '$',
    effective_date: 'N/A',
    rates: {
      standard: 0,
      reduced: [],
      super_reduced: [],
      parking: null,
      zero: false,
      exempt_categories: [],
    },
    notes: 'The US does not have a federal VAT. Sales tax is applied at the state and local level and varies widely.',
  },
  {
    country_code: 'JP',
    country_name: 'Japan',
    currency: 'JPY',
    currency_symbol: '¥',
    effective_date: '2019-10-01',
    rates: {
      standard: 10.0,
      reduced: [{ rate: 8.0, category: 'Food and beverages (excluding alcoholic drinks and dining out)' }],
      super_reduced: [],
      parking: null,
      zero: true,
      exempt_categories: ['financial services', 'education', 'healthcare'],
    },
    notes: 'A reduced consumption tax rate of 8% is applied to certain items.',
  },
  {
    country_code: 'CA',
    country_name: 'Canada',
    currency: 'CAD',
    currency_symbol: '$',
    effective_date: '2008-01-01',
    rates: {
      standard: 5.0,
      reduced: [],
      super_reduced: [],
      parking: null,
      zero: true,
      exempt_categories: ['healthcare', 'education', 'basic groceries'],
    },
    notes: 'Canada has a federal Goods and Services Tax (GST) of 5%. Provinces may add a Provincial Sales Tax (PST) or have a Harmonized Sales Tax (HST).',
  },
  {
    country_code: 'AU',
    country_name: 'Australia',
    currency: 'AUD',
    currency_symbol: '$',
    effective_date: '2000-07-01',
    rates: {
      standard: 10.0,
      reduced: [],
      super_reduced: [],
      parking: null,
      zero: true,
      exempt_categories: ['most basic food', 'healthcare', 'education'],
    },
    notes: 'Goods and Services Tax (GST) is 10%. Many essential items are GST-free.',
  },
  {
    country_code: 'CH',
    country_name: 'Switzerland',
    currency: 'CHF',
    currency_symbol: 'Fr',
    effective_date: '2024-01-01',
    rates: {
      standard: 8.1,
      reduced: [{ rate: 2.6, category: 'Foodstuffs, books, water' }],
      super_reduced: [],
      parking: null,
      zero: false,
      exempt_categories: ['healthcare', 'education'],
    },
    notes: 'A special rate of 3.8% applies to accommodation services.',
  },
];

const CACHE_KEY = 'vatRatesCache';
const CACHE_DURATION = 1000 * 60 * 60 * 24; // 24 hours

interface Cache {
  data: VatRateData[];
  lastFetchedAt: number;
  isFallback: boolean;
}

const getCache = (): Cache | null => {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      const parsed: Cache = JSON.parse(cached);
      if (Date.now() - parsed.lastFetchedAt < CACHE_DURATION) {
        return parsed;
      }
    }
  } catch (error) {
    console.error("Failed to read from cache", error);
  }
  return null;
};

const setCache = (data: VatRateData[], isFallback: boolean) => {
  try {
    const cache: Cache = { data, lastFetchedAt: Date.now(), isFallback };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch (error) {
    console.error("Failed to write to cache", error);
  }
};

class VatRatesService {
  private rates: VatRateData[] = [];
  private lastFetchedAt: number | null = null;
  private isFallback: boolean = false;
  private isInitialized = false;

  private async initialize() {
    if (this.isInitialized) return;

    const cache = getCache();
    if (cache) {
      this.rates = cache.data;
      this.lastFetchedAt = cache.lastFetchedAt;
      this.isFallback = cache.isFallback;
      this.isInitialized = true;
      console.log(cache.isFallback ? 'Initialized from fallback cache.' : 'Initialized from fresh cache.');
      return;
    }

    console.log('No valid cache, performing initial data fetch...');
    await this.refreshRates(true);
    this.isInitialized = true;
  }

  async refreshRates(isInitialLoad: boolean = false) {
    try {
      // This fetch is designed to fail to demonstrate the fallback mechanism.
      const response = await fetch(FAKE_API_URL);
      if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.statusText}`);
      }
      const apiData = await response.json();
      
      // In a real implementation, you would transform the API data to match the VatRateData schema.
      this.rates = apiData.sort((a: VatRateData, b: VatRateData) => a.country_name.localeCompare(b.country_name));
      this.isFallback = false;
      setCache(this.rates, false);
      this.lastFetchedAt = Date.now();
      console.log('Successfully fetched and updated live VAT rates.');
    } catch (error) {
      const message = isInitialLoad ? 'Initial API fetch failed.' : 'API refresh failed.';
      console.warn(`${message} Falling back to seed data. Error:`, error);
      
      this.rates = VAT_RATES_SEED.sort((a, b) => a.country_name.localeCompare(b.country_name));
      this.isFallback = true;
      setCache(this.rates, true);
      this.lastFetchedAt = Date.now();
    }
  }
  
  async getAllRates(): Promise<{ data: VatRateData[], lastFetchedAt: number | null, isFallback: boolean }> {
    await this.initialize();
    return { data: this.rates, lastFetchedAt: this.lastFetchedAt, isFallback: this.isFallback };
  }

  async getCountryRates(countryCode: string): Promise<VatRateData | undefined> {
    await this.initialize();
    return this.rates.find(c => c.country_code === countryCode);
  }
}

export const vatRatesService = new VatRatesService();
