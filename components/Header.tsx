import React from 'react';
import { NavLink } from 'react-router-dom';
import { useDarkMode } from '../hooks/useDarkMode';
import { SunIcon, MoonIcon } from './Icons';

export const Header: React.FC = () => {
  const [isDarkMode, toggleDarkMode] = useDarkMode();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary-500 text-white'
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
    }`;

  return (
    <header className="bg-slate-100/80 dark:bg-slate-800/80 backdrop-blur-sm sticky top-0 z-40 shadow-sm">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <h1 className="text-xl font-bold text-primary-600 dark:text-primary-400">
              <NavLink to="/">Global VAT Calc</NavLink>
            </h1>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4">
            <NavLink to="/" className={navLinkClass}>VAT Calc</NavLink>
            <NavLink to="/sales-tax" className={navLinkClass}>US Sales Tax</NavLink>
            <NavLink to="/rates" className={navLinkClass}>Rates</NavLink>
            <NavLink to="/about" className={navLinkClass}>About</NavLink>
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              aria-label="Toggle dark mode"
            >
              {isDarkMode ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
};
