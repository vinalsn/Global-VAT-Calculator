
import React from 'react';

export const About: React.FC = () => {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-3xl mx-auto bg-white dark:bg-slate-800 p-8 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
        <h2 className="text-3xl font-bold mb-4">About This VAT Calculator</h2>
        <div className="prose prose-slate dark:prose-invert max-w-none">
          <p>
            This Global VAT Calculator is a tool designed to provide quick and easy Value Added Tax (VAT) calculations for countries and regions worldwide. Whether you're a freelancer, a small business owner, or just curious, this app aims to simplify the complexities of VAT.
          </p>

          <h3 className="text-xl font-semibold mt-6 mb-2">Disclaimer</h3>
          <p className="p-4 bg-yellow-100 dark:bg-yellow-900/50 border-l-4 border-yellow-500 rounded">
            <strong>Important:</strong> The information provided by this tool is for informational purposes only and should not be considered financial or legal advice. VAT rates and regulations are subject to change and can be complex. We strive to keep our data accurate and up-to-date, but we cannot guarantee its correctness. Always consult with a qualified professional or a local tax authority for definitive guidance.
          </p>

          <h3 className="text-xl font-semibold mt-6 mb-2">Data Sources</h3>
          <p>
            Our VAT rate data is compiled from publicly available information from governmental tax authorities and reputable financial data providers. The data is cached and refreshed periodically to ensure you have the most current information possible. You can see a "last updated" timestamp on the rates directory pages.
          </p>

          <h3 className="text-xl font-semibold mt-6 mb-2">Features</h3>
          <ul>
            <li>Calculations for Net to Gross and Gross to Net amounts.</li>
            <li>Support for standard, reduced, and super-reduced rates.</li>
            <li>A comprehensive directory of country-specific VAT information.</li>
            <li>Shareable URLs to save and send your calculations.</li>
            <li>A clean, responsive interface with a dark mode option.</li>
          </ul>

          <h3 className="text-xl font-semibold mt-6 mb-2">Feedback & Issues</h3>
          <p>
            Have you found a discrepancy or have a suggestion for improvement? We'd love to hear from you! Please send your feedback to <a href="mailto:feedback@example.com" className="text-primary-600 dark:text-primary-400 hover:underline">feedback@example.com</a>.
          </p>
        </div>
      </div>
    </div>
  );
};
