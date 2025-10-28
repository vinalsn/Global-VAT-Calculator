import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Calculator } from './pages/Calculator';
import { RatesDirectory } from './pages/RatesDirectory';
import { About } from './pages/About';
import { Admin } from './pages/Admin';
import { SalesTaxCalculator } from './pages/SalesTaxCalculator';

const App: React.FC = () => {
  return (
    <HashRouter>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Calculator />} />
            <Route path="/sales-tax" element={<SalesTaxCalculator />} />
            <Route path="/rates" element={<RatesDirectory />} />
            <Route path="/about" element={<About />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </HashRouter>
  );
};

export default App;
