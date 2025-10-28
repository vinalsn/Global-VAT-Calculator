import React, { useReducer, useCallback } from 'react';
import { US_STATES } from '../utils/constants';
import { uspsService } from '../services/uspsService';
import { salesTaxService } from '../services/salesTaxService';
import { ValidatedAddress, SalesTaxResult, AddressInput } from '../types';
import { formatCurrency } from '../utils/formatter';
import { LocationMarkerIcon } from '../components/Icons';

type State = {
    status: 'idle' | 'validating' | 'needsSelection' | 'calculating' | 'success' | 'error';
    addressInput: AddressInput;
    amountStr: string;
    suggestions: ValidatedAddress[];
    validatedAddress: ValidatedAddress | null;
    taxResult: SalesTaxResult | null;
    error: string | null;
};

type Action =
    | { type: 'UPDATE_FIELD'; field: keyof AddressInput | 'amountStr'; value: string }
    | { type: 'VALIDATE' }
    | { type: 'VALIDATION_SUCCESS'; address: ValidatedAddress }
    | { type: 'VALIDATION_SUGGESTIONS'; suggestions: ValidatedAddress[] }
    | { type: 'VALIDATION_ERROR'; message: string }
    | { type: 'SELECT_SUGGESTION'; address: ValidatedAddress }
    | { type: 'CALCULATE_TAX'; address: ValidatedAddress }
    | { type: 'CALCULATION_SUCCESS'; result: SalesTaxResult }
    | { type: 'CALCULATION_ERROR'; message: string };

const initialState: State = {
    status: 'idle',
    addressInput: {
        street1: '1125 Hammond Dr',
        street2: 'Ste 500',
        city: 'Sandy Springs',
        state: 'GA',
        zip: '30328',
    },
    amountStr: '100.00',
    suggestions: [],
    validatedAddress: null,
    taxResult: null,
    error: null,
};

function reducer(state: State, action: Action): State {
    switch (action.type) {
        case 'UPDATE_FIELD':
            if (action.field === 'amountStr') {
                return { ...state, amountStr: action.value };
            }
            return {
                ...state,
                addressInput: { ...state.addressInput, [action.field]: action.value }
            };
        case 'VALIDATE':
            return {
                ...state,
                status: 'validating',
                suggestions: [],
                validatedAddress: null,
                taxResult: null,
                error: null,
            };
        case 'VALIDATION_SUCCESS':
            return {
                ...state,
                validatedAddress: action.address,
                status: 'calculating',
            };
        case 'VALIDATION_SUGGESTIONS':
            return {
                ...state,
                status: 'needsSelection',
                suggestions: action.suggestions,
            };
        case 'VALIDATION_ERROR':
            return {
                ...state,
                status: 'error',
                error: action.message,
            };
        case 'SELECT_SUGGESTION':
            return {
                ...state,
                addressInput: {
                    street1: action.address.street1,
                    street2: action.address.street2 || '',
                    city: action.address.city,
                    state: action.address.state,
                    zip: action.address.zip5,
                },
                validatedAddress: action.address,
                status: 'calculating',
                suggestions: [],
            };
        case 'CALCULATE_TAX':
             return { ...state, status: 'calculating' };
        case 'CALCULATION_SUCCESS':
            return {
                ...state,
                status: 'success',
                taxResult: action.result,
            };
        case 'CALCULATION_ERROR':
            return {
                ...state,
                status: 'error',
                error: action.message,
            };
        default:
            return state;
    }
}

export const SalesTaxCalculator: React.FC = () => {
    const [state, dispatch] = useReducer(reducer, initialState);
    const { status, addressInput, amountStr, suggestions, validatedAddress, taxResult, error } = state;

    const performTaxCalculation = useCallback(async (address: ValidatedAddress) => {
        const amount = parseFloat(amountStr) || 0;
        if (amount <= 0) {
            dispatch({ type: 'CALCULATION_ERROR', message: "Please enter a valid amount greater than zero." });
            return;
        }
        try {
            const result = await salesTaxService.getSalesTax(address, amount);
            dispatch({ type: 'CALCULATION_SUCCESS', result });
        } catch (err) {
            dispatch({ type: 'CALCULATION_ERROR', message: err instanceof Error ? err.message : 'An unknown error occurred.' });
        }
    }, [amountStr]);


    const handleSubmit = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        dispatch({ type: 'VALIDATE' });
        const validationResult = await uspsService.validateAddress(addressInput);

        switch (validationResult.status) {
            case 'SUCCESS':
                dispatch({ type: 'VALIDATION_SUCCESS', address: validationResult.address });
                await performTaxCalculation(validationResult.address);
                break;
            case 'SUGGESTIONS':
                dispatch({ type: 'VALIDATION_SUGGESTIONS', suggestions: validationResult.suggestions });
                break;
            case 'ERROR':
                dispatch({ type: 'VALIDATION_ERROR', message: validationResult.message });
                break;
        }
    }, [addressInput, performTaxCalculation]);

    const handleSelectSuggestion = useCallback(async (address: ValidatedAddress) => {
        dispatch({ type: 'SELECT_SUGGESTION', address });
        await performTaxCalculation(address);
    }, [performTaxCalculation]);

    const handleFieldChange = (field: keyof AddressInput | 'amountStr', value: string) => {
        dispatch({ type: 'UPDATE_FIELD', field, value });
    };
    
    const isLoading = status === 'validating' || status === 'calculating';

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
                <div className="space-y-6">
                    <h2 className="text-2xl font-bold">US Sales Tax Calculator</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 -mt-4">
                        Enter a US address to find the applicable sales tax.
                    </p>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Form fields... */}
                         <div>
                            <label htmlFor="amount" className="block text-sm font-medium mb-1">Amount</label>
                            <div className="relative">
                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                    <span className="text-slate-500 sm:text-sm">$</span>
                                </div>
                                <input type="number" id="amount" value={amountStr} onChange={(e) => handleFieldChange('amountStr', e.target.value)} className="input-field pl-7" step="0.01" required />
                            </div>
                        </div>
                        <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
                             <label className="block text-sm font-medium mb-2">Shipping Address</label>
                             <div className="space-y-3">
                                <input type="text" placeholder="Street Address" value={addressInput.street1} onChange={e => handleFieldChange('street1', e.target.value)} className="input-field" required />
                                <input type="text" placeholder="Apt, suite, etc. (optional)" value={addressInput.street2} onChange={e => handleFieldChange('street2', e.target.value)} className="input-field" />
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <input type="text" placeholder="City" value={addressInput.city} onChange={e => handleFieldChange('city', e.target.value)} className="input-field" required />
                                    <select value={addressInput.state} onChange={e => handleFieldChange('state', e.target.value)} className="input-field" required>
                                        {US_STATES.map(s => <option key={s.abbreviation} value={s.abbreviation}>{s.name}</option>)}
                                    </select>
                                    <input type="text" placeholder="ZIP Code" value={addressInput.zip} onChange={e => handleFieldChange('zip', e.target.value)} className="input-field" required />
                                </div>
                             </div>
                        </div>
                        <button type="submit" disabled={isLoading} className="w-full px-4 py-3 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:bg-slate-400 dark:disabled:bg-slate-600 transition-colors">
                            {isLoading ? 'Calculating...' : 'Calculate Sales Tax'}
                        </button>
                    </form>
                </div>

                <div className="sticky top-20">
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 min-h-[20rem]">
                         <h3 className="text-lg font-semibold text-center mb-4">Tax Results</h3>
                         {isLoading && <div className="text-center p-8">Calculating...</div>}
                         {status === 'error' && <div className="p-4 bg-red-100 dark:bg-red-900/50 border border-red-300 dark:border-red-700 rounded-lg text-center text-red-800 dark:text-red-200">{error}</div>}
                         
                         {status === 'idle' && (
                             <div className="text-center text-slate-500 dark:text-slate-400 pt-8">Enter an amount and address to calculate sales tax.</div>
                         )}

                         {status === 'needsSelection' && (
                             <div className="p-4 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
                                 <h4 className="font-semibold text-blue-800 dark:text-blue-200">Did you mean...?</h4>
                                 <p className="text-sm text-blue-700 dark:text-blue-300 mb-3">We found a few possible matches for your address.</p>
                                 <div className="space-y-2">
                                     {suggestions.map((addr, idx) => (
                                         <button key={idx} onClick={() => handleSelectSuggestion(addr)} className="w-full text-left p-2 rounded-md bg-blue-200 dark:bg-blue-800 hover:bg-blue-300 dark:hover:bg-blue-700 transition-colors">
                                             {addr.street1}{addr.street2 ? `, ${addr.street2}` : ''}, {addr.city}, {addr.state} {addr.zip5}
                                         </button>
                                     ))}
                                 </div>
                             </div>
                         )}

                         {taxResult && validatedAddress && (status === 'success' || status === 'calculating') && (
                             <div>
                                <div className="text-sm text-slate-500 dark:text-slate-400 mb-4 p-3 bg-slate-100 dark:bg-slate-900 rounded-lg">
                                    <p className="font-semibold flex items-center"><LocationMarkerIcon className="w-4 h-4 mr-2" /> Tax Jurisdiction:</p>
                                    <p>{validatedAddress.street1}, {validatedAddress.city}, {validatedAddress.state} {validatedAddress.zip5}</p>
                                    <p className="text-xs mt-1">{taxResult.rate_info.notes}</p>
                                </div>
                                <div className="space-y-4">
                                     <div className="flex justify-between items-baseline"><span className="text-slate-500 dark:text-slate-400">Taxable Amount</span><span className="font-semibold text-xl">{formatCurrency(taxResult.taxable_amount, 'USD')}</span></div>
                                    <div className="flex justify-between items-baseline"><span className="text-slate-500 dark:text-slate-400">Sales Tax ({(taxResult.rate_info.total_rate * 100).toFixed(3)}%)</span><span className="font-semibold text-xl">{formatCurrency(taxResult.total_tax_amount, 'USD')}</span></div>
                                    <div className="border-t border-slate-200 dark:border-slate-600 my-2"></div>
                                    <div className="flex justify-between items-baseline"><span className="text-slate-500 dark:text-slate-400 font-bold">Total</span><span className="font-bold text-primary-600 dark:text-primary-400 text-3xl">{formatCurrency(taxResult.total_amount_with_tax, 'USD')}</span></div>
                                </div>
                                <details className="mt-6 text-sm">
                                    <summary className="cursor-pointer text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200">View Tax Breakdown</summary>
                                    <ul className="mt-2 pl-4 border-l-2 border-slate-200 dark:border-slate-700 space-y-1">
                                        {taxResult.breakdown.map(item => (<li key={item.type} className="flex justify-between"><span>{item.type} ({(item.rate * 100).toFixed(3)}%)</span><span>{formatCurrency(item.amount, 'USD')}</span></li>))}
                                    </ul>
                                </details>
                             </div>
                         )}
                    </div>
                </div>
            </div>
            <style>{`.input-field { width: 100%; padding: 0.75rem 1rem; background-color: transparent; border: 1px solid; border-radius: 0.5rem; box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05); } .dark .input-field { background-color: rgb(30 41 59 / 1); border-color: rgb(71 85 105 / 1); } .input-field { background-color: #fff; border-color: rgb(203 213 225 / 1); } .input-field:focus { outline: 2px solid transparent; outline-offset: 2px; --tw-ring-offset-shadow: var(--tw-ring-inset) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color); --tw-ring-shadow: var(--tw-ring-inset) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color); box-shadow: var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow, 0 0 #0000); --tw-ring-color: #3b82f6; }`}</style>
        </div>
    );
};