import { useState, useEffect, useCallback } from 'react';
import { VatRateData } from '../types';
import { vatRatesService } from '../services/vatRatesService';

interface VatRatesState {
  data: VatRateData[];
  lastFetchedAt: number | null;
  isLoading: boolean;
  error: Error | null;
  isFallback: boolean;
}

export function useVatRates() {
  const [state, setState] = useState<VatRatesState>({
    data: [],
    lastFetchedAt: null,
    isLoading: true,
    error: null,
    isFallback: false,
  });

  const fetchRates = useCallback(async () => {
    setState(prevState => ({ ...prevState, isLoading: true }));
    try {
      const { data, lastFetchedAt, isFallback } = await vatRatesService.getAllRates();
      setState({ data, lastFetchedAt, isLoading: false, error: null, isFallback });
    } catch (err) {
      setState(prevState => ({
        ...prevState,
        isLoading: false,
        error: err instanceof Error ? err : new Error('An unknown error occurred'),
      }));
    }
  }, []);

  useEffect(() => {
    fetchRates();
  }, [fetchRates]);

  const refresh = useCallback(async () => {
    await vatRatesService.refreshRates();
    await fetchRates();
  }, [fetchRates]);

  const getCountryByCode = useCallback((code: string) => {
    return state.data.find(c => c.country_code === code);
  }, [state.data]);
  
  return { ...state, getCountryByCode, refresh };
}
