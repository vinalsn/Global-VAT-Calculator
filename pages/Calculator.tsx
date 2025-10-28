import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useVatRates } from '../hooks/useVatRates';
import { useVatCalculator } from '../hooks/useVatCalculator';
// fix: Removed unused RateType from import
import { VatRateData } from '../types';
import { formatCurrency } from '../utils/formatter';
import { CopyButton } from '../components/CopyButton';
import { ChevronDownIcon, ShareIcon } from '../components/Icons';

const CountrySelector: React.FC<{
  countries: { code: string; name: string }[];
  selectedCountryCode: string;
  onSelect: (code: string) => void;
}> = ({ countries, selectedCountryCode, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCountries = useMemo(() =>
    countries.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase())),
    [countries, searchTerm]
  );
  
  const selectedCountryName = countries.find(c => c.code === selectedCountryCode)?.name || 'Select Country';

  return (
    <div className="relative w-full">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full px-4 py-3 text-left bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
      >
        <span>
            {selectedCountryCode ? `🇨 ${selectedCountryName.substring(0,1)} ` : ''}
            {selectedCountryName}
        </span>
        <ChevronDownIcon className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          <div className="p-2">
            <input
              type="text"
              placeholder="Search country..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <ul>
            {filteredCountries.map(country => (
              <li
                key={country.code}
                onClick={() => {
                  onSelect(country.code);
                  setIsOpen(false);
                  setSearchTerm('');
                }}
                className="px-4 py-2 cursor-pointer hover:bg-primary-100 dark:hover:bg-primary-900"
              >
                {country.name}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};


const ResultsCard: React.FC<{
    result: ReturnType<typeof useVatCalculator>;
    currency: string;
    onShare: () => void;
}> = ({ result, currency, onShare }) => {
    
    const formattedNet = formatCurrency(result.totalNet, currency);
    const formattedVat = formatCurrency(result.totalVat, currency);
    const formattedGross = formatCurrency(result.totalGross, currency);
    
    const totalsText = `Net: ${formattedNet}\nVAT (${result.rateUsed}%): ${formattedVat}\nGross: ${formattedGross}`;
    const lineItemText = `1 Unit\nNet: ${formatCurrency(result.net, currency)}\nVAT: ${formatCurrency(result.vat, currency)}\nGross: ${formatCurrency(result.gross, currency)}`;
    const jsonText = JSON.stringify({
        net: result.totalNet.toFixed(2),
        vat: result.totalVat.toFixed(2),
        gross: result.totalGross.toFixed(2),
        rate: result.rateUsed,
        currency
    }, null, 2);

    if (result.error) {
         return (
             <div className="p-6 bg-yellow-100 dark:bg-yellow-900/50 border border-yellow-300 dark:border-yellow-700 rounded-lg text-center text-yellow-800 dark:text-yellow-200">
                <p>{result.error}</p>
             </div>
         );
    }
    
    if (result.totalGross === 0) return null;

    return (
        <div className="sticky top-20">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700">
                <h3 className="text-lg font-semibold text-center mb-4">Calculation Results</h3>
                <div className="space-y-4">
                    <div className="flex justify-between items-baseline">
                        <span className="text-slate-500 dark:text-slate-400">Net Amount</span>
                        <span className="font-semibold text-2xl">{formattedNet}</span>
                    </div>
                    <div className="flex justify-between items-baseline">
                        <span className="text-slate-500 dark:text-slate-400">VAT ({result.rateUsed}%)</span>
                        <span className="font-semibold text-2xl">{formattedVat}</span>
                    </div>
                    <div className="border-t border-slate-200 dark:border-slate-600 my-2"></div>
                    <div className="flex justify-between items-baseline">
                        <span className="text-slate-500 dark:text-slate-400 font-bold">Gross Amount</span>
                        <span className="font-bold text-primary-600 dark:text-primary-400 text-3xl">{formattedGross}</span>
                    </div>
                </div>
                <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <CopyButton textToCopy={totalsText}>Copy Totals</CopyButton>
                    <CopyButton textToCopy={lineItemText}>Copy Item</CopyButton>
                    <CopyButton textToCopy={jsonText}>Copy JSON</CopyButton>
                    <button onClick={onShare} className="flex items-center justify-center space-x-2 px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600">
                        <ShareIcon className="w-3.5 h-3.5" />
                        <span>Share</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

export const Calculator: React.FC = () => {
  const { data: countriesData, isLoading, getCountryByCode, isFallback, lastFetchedAt } = useVatRates();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [countryCode, setCountryCode] = useState<string>(searchParams.get('country') || 'DE');
  const [amountStr, setAmountStr] = useState<string>(searchParams.get('amount') || '100.00');
  const [quantityStr, setQuantityStr] = useState<string>(searchParams.get('quantity') || '1');
  const [isGross, setIsGross] = useState<boolean>(searchParams.get('isGross') === 'true');

  const countryData = useMemo(() => getCountryByCode(countryCode), [countryCode, getCountryByCode]);
  
  const availableRates = useMemo(() => {
    const rates: { label: string; value: string; rate: number }[] = [];
    if (!countryData) return rates;

    rates.push({ label: `Standard (${countryData.rates.standard}%)`, value: `standard-0`, rate: countryData.rates.standard });
    countryData.rates.reduced.forEach((r, i) => rates.push({ label: `Reduced: ${r.category} (${r.rate}%)`, value: `reduced-${i}`, rate: r.rate }));
    countryData.rates.super_reduced.forEach((r, i) => rates.push({ label: `Super Reduced: ${r.category} (${r.rate}%)`, value: `super_reduced-${i}`, rate: r.rate }));
    if (countryData.rates.parking) {
        rates.push({ label: `Parking (${countryData.rates.parking}%)`, value: `parking-0`, rate: countryData.rates.parking });
    }

    return rates;
  }, [countryData]);
  
  const [selectedRateValue, setSelectedRateValue] = useState(searchParams.get('rate') || availableRates[0]?.value || 'standard-0');

  useEffect(() => {
    if (availableRates.length > 0) {
        const urlRate = searchParams.get('rate');
        if (urlRate && availableRates.some(r => r.value === urlRate)) {
            setSelectedRateValue(urlRate);
        } else {
            setSelectedRateValue(availableRates[0].value);
        }
    }
  }, [countryCode, availableRates, searchParams]);
  
  useEffect(() => {
      const params = new URLSearchParams();
      if (countryCode) params.set('country', countryCode);
      if (amountStr) params.set('amount', amountStr);
      if (quantityStr) params.set('quantity', quantityStr);
      if (isGross) params.set('isGross', 'true');
      if (selectedRateValue) params.set('rate', selectedRateValue);
      setSearchParams(params, { replace: true });
  }, [countryCode, amountStr, quantityStr, isGross, selectedRateValue, setSearchParams]);

  const selectedRate = useMemo(() => {
      const [type, indexStr] = selectedRateValue.split('-');
      const index = parseInt(indexStr, 10);
      if (!countryData) return { type: 'standard', rate: 0 };
      
      switch(type) {
          case 'reduced': return { type, rate: countryData.rates.reduced[index]?.rate || 0 };
          case 'super_reduced': return { type, rate: countryData.rates.super_reduced[index]?.rate || 0 };
          case 'parking': return { type, rate: countryData.rates.parking || 0 };
          default: return { type: 'standard', rate: countryData.rates.standard };
      }
  }, [selectedRateValue, countryData]);


  const amount = parseFloat(amountStr) || 0;
  const quantity = parseInt(quantityStr) || 1;

  const result = useVatCalculator({ amount, quantity, isGross, countryData, selectedRate });
  
  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    alert('Link copied to clipboard!');
  };

  if (isLoading) {
    return <div className="text-center p-8">Loading VAT data...</div>;
  }

  const countries = countriesData.map(c => ({ code: c.country_code, name: c.country_name }));

  return (
    <>
      {isFallback && lastFetchedAt && (
        <div className="bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-200 text-center p-2 text-sm sticky top-16 z-30">
          Could not fetch live rates. Showing cached data from {new Date(lastFetchedAt).toLocaleString()}. Some rates may be outdated.
        </div>
      )}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">VAT Calculator</h2>
            
            <div>
                <label className="block text-sm font-medium mb-1">Country</label>
                <CountrySelector countries={countries} selectedCountryCode={countryCode} onSelect={setCountryCode} />
            </div>

            <div>
                <label htmlFor="amount" className="block text-sm font-medium mb-1">Amount</label>
                <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <span className="text-slate-500 sm:text-sm">{countryData?.currency_symbol || '$'}</span>
                    </div>
                    <input
                        type="number"
                        id="amount"
                        value={amountStr}
                        onChange={(e) => setAmountStr(e.target.value)}
                        className="w-full pl-7 pr-12 py-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                        step="0.01"
                    />
                </div>
            </div>
            
            <div className="flex items-center space-x-4">
                <span className="text-sm font-medium">Price is</span>
                <div className="flex items-center p-1 bg-slate-200 dark:bg-slate-700 rounded-lg">
                    <button onClick={() => setIsGross(false)} className={`px-4 py-1.5 text-sm rounded-md transition-colors ${!isGross ? 'bg-white dark:bg-slate-800 shadow' : ''}`}>
                        Net (excl. VAT)
                    </button>
                    <button onClick={() => setIsGross(true)} className={`px-4 py-1.5 text-sm rounded-md transition-colors ${isGross ? 'bg-white dark:bg-slate-800 shadow' : ''}`}>
                        Gross (incl. VAT)
                    </button>
                </div>
            </div>

            <div>
                <label htmlFor="rate" className="block text-sm font-medium mb-1">VAT Rate</label>
                <select
                    id="rate"
                    value={selectedRateValue}
                    onChange={e => setSelectedRateValue(e.target.value)}
                    className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    disabled={availableRates.length <= 1}
                >
                    {availableRates.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
            </div>
            
            <div>
                <label htmlFor="quantity" className="block text-sm font-medium mb-1">Quantity</label>
                <input
                    type="number"
                    id="quantity"
                    value={quantityStr}
                    onChange={(e) => setQuantityStr(e.target.value)}
                    className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    step="1"
                    min="1"
                />
            </div>

          </div>
          <div>
            <ResultsCard result={result} currency={countryData?.currency || 'USD'} onShare={handleShare} />
          </div>
        </div>
      </div>
    </>
  );
};