import React, { useState } from 'react';
import { useVatRates } from '../hooks/useVatRates';

export const Admin: React.FC = () => {
  const { data, lastFetchedAt, isLoading, error, isFallback, refresh } = useVatRates();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refresh();
    setIsRefreshing(false);
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold mb-4">Admin Data Viewer</h2>
        <p className="mb-4 text-slate-600 dark:text-slate-400">This page displays the raw, cached VAT data for debugging purposes.</p>

        {isLoading && <p>Loading data...</p>}
        {error && <p className="text-red-500">Error: {error.message}</p>}
        
        {lastFetchedAt && (
          <div className="mb-4 p-4 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <h3 className="font-semibold">Cache Information</h3>
            <p className="text-sm">Last Fetched: {new Date(lastFetchedAt).toLocaleString()}</p>
            {isFallback ? (
                <p className="text-sm text-yellow-600 dark:text-yellow-400 font-semibold">Status: Using fallback data.</p>
            ) : (
                <p className="text-sm text-green-600 dark:text-green-400 font-semibold">Status: Using live data.</p>
            )}
            <button
              onClick={handleRefresh}
              disabled={isRefreshing || isLoading}
              className="mt-4 px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:bg-slate-400 dark:disabled:bg-slate-600 transition-colors"
            >
              {isRefreshing ? 'Refreshing...' : 'Force Refresh From API'}
            </button>
          </div>
        )}
        
        <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
          {JSON.stringify(data, null, 2)}
        </pre>
      </div>
    </div>
  );
};
