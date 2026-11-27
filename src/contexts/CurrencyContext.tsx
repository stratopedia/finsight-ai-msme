import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Currency } from '../types';

export const STANDARD_EXCHANGE_RATE_USD_TO_INR = 83.0; // 1 USD = 83.0 INR

export interface CurrencyContextType {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  toggleCurrency: () => void;
  exchangeRate: number; // USD to INR multiplier (83.0)
  symbol: string;
  convertAmount: (amountInInr: number) => number;
  formatCompact: (amountInInr: number, precision?: number) => string;
  formatFull: (amountInInr: number) => string;
  formatSignedCompact: (amountInInr: number, precision?: number) => string;
  convertText: (text: string) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<Currency>(() => {
    try {
      const saved = localStorage.getItem('finsight_currency');
      if (saved === 'USD' || saved === 'INR') {
        return saved;
      }
    } catch {
      // Ignore localStorage errors (e.g. sandboxed iframes)
    }
    return 'INR';
  });

  const exchangeRate = STANDARD_EXCHANGE_RATE_USD_TO_INR;

  const setCurrency = (c: Currency) => {
    setCurrencyState(c);
    try {
      localStorage.setItem('finsight_currency', c);
    } catch {
      // Ignore
    }
  };

  const toggleCurrency = () => {
    setCurrency(currency === 'INR' ? 'USD' : 'INR');
  };

  const symbol = currency === 'INR' ? '₹' : '$';

  const convertAmount = (amountInInr: number): number => {
    if (currency === 'INR') return amountInInr;
    return amountInInr / exchangeRate;
  };

  const formatCompact = (amountInInr: number, precision: number = 1): string => {
    if (amountInInr === 0) {
      return currency === 'INR' ? '₹0' : '$0';
    }

    const isNeg = amountInInr < 0;
    const absInr = Math.abs(amountInInr);

    if (currency === 'INR') {
      let formatted = '';
      if (absInr >= 1e7) {
        formatted = `₹${(absInr / 1e7).toFixed(precision)}Cr`;
      } else if (absInr >= 1e5) {
        formatted = `₹${(absInr / 1e5).toFixed(precision)}L`;
      } else if (absInr >= 1e3) {
        formatted = `₹${(absInr / 1e3).toFixed(precision)}K`;
      } else {
        formatted = `₹${Math.round(absInr).toLocaleString('en-IN')}`;
      }
      return isNeg ? `-${formatted}` : formatted;
    } else {
      const usd = absInr / exchangeRate;
      let formatted = '';
      if (usd >= 1e6) {
        formatted = `$${(usd / 1e6).toFixed(precision)}M`;
      } else if (usd >= 1e3) {
        formatted = `$${(usd / 1e3).toFixed(precision)}K`;
      } else {
        formatted = `$${Math.round(usd).toLocaleString('en-US')}`;
      }
      return isNeg ? `-${formatted}` : formatted;
    }
  };

  const formatFull = (amountInInr: number): string => {
    if (currency === 'INR') {
      return `₹${Math.round(amountInInr).toLocaleString('en-IN')}`;
    } else {
      const usd = amountInInr / exchangeRate;
      return `$${Math.round(usd).toLocaleString('en-US')}`;
    }
  };

  const formatSignedCompact = (amountInInr: number, precision: number = 1): string => {
    const sign = amountInInr >= 0 ? '+' : '-';
    const absFormatted = formatCompact(Math.abs(amountInInr), precision);
    return `${sign}${absFormatted}`;
  };

  const convertText = (text: string): string => {
    if (!text || currency === 'INR') return text;

    // 1. ₹X.X Lakh Cr / ₹X Lakh Cr
    let res = text.replace(/₹\s*(\d+(?:\.\d+)?)\s*(?:Lakh\s*Cr|Lakh\s*Crore)/gi, (_, num) => {
      const valInr = parseFloat(num) * 1e12;
      const valUsd = valInr / exchangeRate;
      const inBillion = valUsd / 1e9;
      return `$${inBillion.toFixed(1)}B`;
    });

    // 2. ₹X.X Cr / ₹X Cr
    res = res.replace(/₹\s*(\d+(?:\.\d+)?)\s*Cr(?:ore)?/gi, (_, num) => {
      const valInr = parseFloat(num) * 1e7;
      const valUsd = valInr / exchangeRate;
      if (valUsd >= 1e6) {
        return `$${(valUsd / 1e6).toFixed(2)}M`;
      }
      return `$${(valUsd / 1e3).toFixed(1)}K`;
    });

    // 3. ₹X.X L / ₹X L / ₹X.XXL / ₹XL / ₹X Lakhs
    res = res.replace(/₹\s*(\d+(?:\.\d+)?)\s*L(?:akh(?:s)?)?/gi, (_, num) => {
      const valInr = parseFloat(num) * 100000;
      const valUsd = valInr / exchangeRate;
      if (valUsd >= 1e6) {
        return `$${(valUsd / 1e6).toFixed(2)}M`;
      }
      if (valUsd >= 1e3) {
        return `$${(valUsd / 1e3).toFixed(1)}K`;
      }
      return `$${Math.round(valUsd)}`;
    });

    // 4. ₹X,XX,XXX or ₹XXXX (comma formatted or raw >= 4 digits)
    res = res.replace(/₹\s*(\d{1,3}(?:,\d{2,3})+|\d{4,})/g, (_, numStr) => {
      const cleanNum = parseFloat(numStr.replace(/,/g, ''));
      if (isNaN(cleanNum)) return _;
      const valUsd = cleanNum / exchangeRate;
      if (valUsd >= 1e6) {
        return `$${(valUsd / 1e6).toFixed(2)}M`;
      }
      if (valUsd >= 1e3) {
        return `$${(valUsd / 1e3).toFixed(1)}K`;
      }
      return `$${Math.round(valUsd).toLocaleString('en-US')}`;
    });

    // 5. ₹0
    res = res.replace(/₹0\b/g, '$0');

    return res;
  };

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        toggleCurrency,
        exchangeRate,
        symbol,
        convertAmount,
        formatCompact,
        formatFull,
        formatSignedCompact,
        convertText
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = (): CurrencyContextType => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};
