import React, { useState, useMemo } from 'react';
import { useVatRates } from '../hooks/useVatRates';
import { VatRateData } from '../types';

const RateBadge: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <span className={`text-xs font-semibold mr-2 px-2.5 py-0.5 rounded-full ${className}`}>
    {children}
  </span>
);

const CountryCard: React.FC<{ country: VatRateData }> = ({ country }) => {
  const { rates, country_name, country_code, effective_date, notes } = country;

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
      <h3 className="text-xl font-bold mb-2">{country_name} ({country_code})</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Rates effective from: {effective_date}</p>
      
      <div className="space-y-3">
        <div>
          <RateBadge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">Standard</RateBadge>
          <span className="font-mono text-lg">{rates.standard}%</span>
        </div>
        {rates.reduced.length > 0 && (
          <div>
            <RateBadge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">Reduced</RateBadge>
            {rates.reduced.map((r, i) => (
                <span key={i} className="font-mono text-lg mr-2">{r.rate}%</span>
            ))}
          </div>
        )}
        {rates.super_reduced.length > 0 && (
          <div>
            <RateBadge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300">Super Reduced</RateBadge>
             {rates.super_reduced.map((r, i) => (
                <span key={i} className="font-mono text-lg mr-2">{r.rate}%</span>
            ))}
          </div>
        )}
        {rates.parking && (
          <div>
            <RateBadge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">Parking</RateBadge>
            <span className="font-mono text-lg">{rates.parking}%</span>
          </div>
        )}
      </div>

      {notes && <p className="mt-4 text-sm text-slate-600 dark:text-slate-300 italic">{notes}</p>}
    </div>
  );
};

export const RatesDirectory: React.FC = () => {
  const { data: countries, isLoading, isFallback, lastFetchedAt } = useVatRates();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCountries = useMemo(() => {
    if (!searchTerm) return countries;
    return countries.filter(
      c =>
        c.country_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.country_code.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [countries, searchTerm]);

  if (isLoading) {
    return <div className="text-center p-8">Loading VAT data...</div>;
  }

  return (
    <>
      {isFallback && lastFetchedAt && (
        <div className="bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-200 text-center p-2 text-sm sticky top-16 z-30">
          Could not fetch live rates. Showing cached data from {new Date(lastFetchedAt).toLocaleString()}. Some rates may be outdated.
        </div>
      )}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-3xl font-bold text-center mb-2">VAT Rates Directory</h2>
        <p className="text-center text-slate-500 dark:text-slate-400 mb-8">A comprehensive list of VAT rates around the world.</p>

        <div className="max-w-xl mx-auto mb-8">
          <input
            type="text"
            placeholder="Search by country name or code..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCountries.map(country => (
            <CountryCard key={country.country_code} country={country} />
          ))}
        </div>
      </div>
    </>
  );
};
