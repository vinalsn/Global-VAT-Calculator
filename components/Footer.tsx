
import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-100 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 mt-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center text-sm text-slate-500 dark:text-slate-400">
          <p className="font-semibold mb-2">
            Disclaimer: This tool is for informational purposes only. Always verify rates with official local tax authorities before making financial decisions.
          </p>
          <div className="flex justify-center space-x-4">
            <Link to="/about" className="hover:text-primary-500 transition-colors">About</Link>
            <span>&bull;</span>
            <a href="mailto:feedback@example.com" className="hover:text-primary-500 transition-colors">Feedback</a>
            <span>&bull;</span>
            <Link to="/admin" className="hover:text-primary-500 transition-colors">Admin Data</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
