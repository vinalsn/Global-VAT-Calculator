
import { useMemo } from 'react';
import { VatRateData } from '../types';

interface CalculatorInput {
  amount: number;
  quantity: number;
  isGross: boolean;
  countryData?: VatRateData;
  selectedRate: { type: string, rate: number };
}

interface CalculationResult {
  net: number;
  vat: number;
  gross: number;
  totalNet: number;
  totalVat: number;
  totalGross: number;
  rateUsed: number;
  error: string | null;
}

export function useVatCalculator({ amount, quantity, isGross, countryData, selectedRate }: CalculatorInput): CalculationResult {
  return useMemo(() => {
    const result: CalculationResult = {
      net: 0, vat: 0, gross: 0, totalNet: 0, totalVat: 0, totalGross: 0, rateUsed: 0, error: null
    };
    
    if (!countryData || amount <= 0 || quantity <= 0) {
      return result;
    }

    if (countryData.rates.standard === 0 && countryData.notes.includes("Sales tax")) {
      result.error = "This country uses Sales Tax, not VAT.";
      result.net = amount;
      result.gross = amount;
      result.totalNet = amount * quantity;
      result.totalGross = amount * quantity;
      return result;
    }
    
    const rate = selectedRate.rate / 100;
    result.rateUsed = selectedRate.rate;

    let net = 0, gross = 0;

    if (isGross) {
      gross = amount;
      net = gross / (1 + rate);
    } else {
      net = amount;
      gross = net * (1 + rate);
    }

    const vat = gross - net;

    result.net = net;
    result.vat = vat;
    result.gross = gross;
    result.totalNet = net * quantity;
    result.totalVat = vat * quantity;
    result.totalGross = gross * quantity;

    return result;
  }, [amount, quantity, isGross, countryData, selectedRate]);
}
