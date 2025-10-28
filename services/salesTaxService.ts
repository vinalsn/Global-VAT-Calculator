import { ValidatedAddress, SalesTaxResult, SalesTaxRateInfo, SalesTaxBreakdownItem } from '../types';

// Simulate a Sales Tax Rate API

const salesTaxRatesByZip: { [zip: string]: SalesTaxRateInfo } = {
    '94043': { // Mountain View, CA
        state_rate: 0.06,
        county_rate: 0.0125, // Santa Clara County
        city_rate: 0.00,
        district_rate: 0.02, // VTA, etc.
        total_rate: 0.0925,
        notes: "Rates for Mountain View, CA"
    },
    '95014': { // Cupertino, CA
        state_rate: 0.06,
        county_rate: 0.0125, // Santa Clara County
        city_rate: 0.00,
        district_rate: 0.02125,
        total_rate: 0.09375,
        notes: "Rates for Cupertino, CA"
    },
    '75201': { // Dallas, TX
        state_rate: 0.0625,
        county_rate: 0.00,
        city_rate: 0.01,
        district_rate: 0.01, // Dallas MTA
        total_rate: 0.0825,
        notes: "Rates for Dallas, TX"
    },
    '30328': { // Sandy Springs, GA
        state_rate: 0.04,
        county_rate: 0.03, // Fulton County
        city_rate: 0.00,
        district_rate: 0.019, // MARTA, etc.
        total_rate: 0.089,
        notes: "Rates for Sandy Springs, GA"
    }
};

export const salesTaxService = {
    async getSalesTax(address: ValidatedAddress, amount: number): Promise<SalesTaxResult> {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const rateInfo = salesTaxRatesByZip[address.zip5];

                if (!rateInfo) {
                    reject(new Error(`Sales tax rates not available for ZIP code ${address.zip5}. This is a demo; only a few ZIPs are supported.`));
                    return;
                }
                
                const taxableAmount = amount; // Assuming entire amount is taxable for simplicity
                const totalTaxAmount = taxableAmount * rateInfo.total_rate;

                // fix: Explicitly type the array of breakdown items to ensure type compatibility with SalesTaxBreakdownItem[].
                const breakdownItems: SalesTaxBreakdownItem[] = [
                    { type: 'State', rate: rateInfo.state_rate, amount: taxableAmount * rateInfo.state_rate },
                    { type: 'County', rate: rateInfo.county_rate, amount: taxableAmount * rateInfo.county_rate },
                    { type: 'City', rate: rateInfo.city_rate, amount: taxableAmount * rateInfo.city_rate },
                    { type: 'Special District', rate: rateInfo.district_rate, amount: taxableAmount * rateInfo.district_rate },
                ];

                const breakdown = breakdownItems.filter(item => item.amount > 0);

                resolve({
                    total_tax_amount: totalTaxAmount,
                    total_amount_with_tax: taxableAmount + totalTaxAmount,
                    taxable_amount: taxableAmount,
                    rate_info: rateInfo,
                    breakdown: breakdown
                });

            }, 800); // Simulate network delay
        });
    }
};