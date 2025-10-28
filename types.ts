// types.ts for VAT Calculator
export interface Rate {
  rate: number;
  category: string;
}

export interface VatRates {
  standard: number;
  reduced: Rate[];
  super_reduced: Rate[];
  parking: number | null;
  zero: boolean;
  exempt_categories: string[];
}

export interface VatRateData {
  country_code: string;
  country_name: string;
  currency: string;
  currency_symbol: string;
  effective_date: string;
  rates: VatRates;
  notes: string;
}

// types.ts for Sales Tax Calculator
export interface AddressInput {
    street1: string;
    street2: string;
    city: string;
    state: string;
    zip: string;
}

export interface ValidatedAddress {
    street1: string;
    street2?: string;
    city: string;
    state: string;
    zip5: string;
    zip4?: string;
}

export type ValidationResult =
  | { status: 'SUCCESS'; address: ValidatedAddress }
  | { status: 'SUGGESTIONS'; suggestions: ValidatedAddress[] }
  | { status: 'ERROR'; message: string };


export interface SalesTaxRateInfo {
    state_rate: number;
    county_rate: number;
    city_rate: number;
    district_rate: number;
    total_rate: number;
    notes: string;
}

export interface SalesTaxBreakdownItem {
    type: 'State' | 'County' | 'City' | 'Special District';
    rate: number;
    amount: number;
}

export interface SalesTaxResult {
    total_tax_amount: number;
    total_amount_with_tax: number;
    taxable_amount: number;
    rate_info: SalesTaxRateInfo;
    breakdown: SalesTaxBreakdownItem[];
}