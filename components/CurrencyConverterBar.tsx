import React, { useState, useEffect } from 'react';
import { DollarSign, ArrowLeftRight, Settings, Check, RefreshCw, Calculator, TrendingUp } from 'lucide-react';
import { getDollarExchangeRate, setDollarExchangeRate, convertUsdToIqd, convertIqdToUsd } from '../services/currencyService';

interface CurrencyConverterBarProps {
  onRateChange?: (newRate: number) => void;
  className?: string;
}

export const CurrencyConverterBar: React.FC<CurrencyConverterBarProps> = ({ onRateChange, className = '' }) => {
  const [rate, setRate] = useState<number>(getDollarExchangeRate());
  const [isEditingRate, setIsEditingRate] = useState(false);
  const [hundredRateInput, setHundredRateInput] = useState<string>((getDollarExchangeRate() * 100).toString());
  
  // Converter inputs
  const [usdVal, setUsdVal] = useState<string>('100');
  const [iqdVal, setIqdVal] = useState<string>((getDollarExchangeRate() * 100).toString());
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const handleRateChange = (e: any) => {
      const newR = e.detail;
      setRate(newR);
      setHundredRateInput((newR * 100).toString());
      // Re-evaluate converter
      const numUsd = parseFloat(usdVal) || 0;
      setIqdVal(Math.round(numUsd * newR).toString());
    };

    window.addEventListener('dollarRateChanged', handleRateChange);
    return () => window.removeEventListener('dollarRateChanged', handleRateChange);
  }, [usdVal]);

  const handleSaveRate = (newPerDollarRate: number) => {
    if (newPerDollarRate > 0) {
      setRate(newPerDollarRate);
      setDollarExchangeRate(newPerDollarRate);
      setHundredRateInput((newPerDollarRate * 100).toString());
      setIsEditingRate(false);
      if (onRateChange) onRateChange(newPerDollarRate);

      // update conversion
      const numUsd = parseFloat(usdVal) || 0;
      setIqdVal(Math.round(numUsd * newPerDollarRate).toString());
    }
  };

  const handleHundredInputChange = (valStr: string) => {
    setHundredRateInput(valStr);
    const num = parseFloat(valStr);
    if (!isNaN(num) && num > 0) {
      const perUsd = num / 100;
      setRate(perUsd);
      setDollarExchangeRate(perUsd);
      if (onRateChange) onRateChange(perUsd);
    }
  };

  const handleUsdChange = (valStr: string) => {
    setUsdVal(valStr);
    const numUsd = parseFloat(valStr);
    if (isNaN(numUsd) || valStr === '') {
      setIqdVal('');
    } else {
      setIqdVal(Math.round(numUsd * rate).toString());
    }
  };

  const handleIqdChange = (valStr: string) => {
    setIqdVal(valStr);
    const numIqd = parseFloat(valStr);
    if (isNaN(numIqd) || valStr === '') {
      setUsdVal('');
    } else {
      setUsdVal((Math.round((numIqd / rate) * 100) / 100).toString());
    }
  };

  const presets = [
    { label: '150,000 IQD', value: 1500 },
    { label: '152,500 IQD', value: 1525 },
    { label: '153,000 IQD', value: 1530 },
    { label: '154,000 IQD', value: 1540 },
  ];

  return (
    <div className={`bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-2xl shadow-lg border border-emerald-500/20 overflow-hidden ${className}`}>
      {/* Top Banner Row */}
      <div className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/20 rounded-xl border border-emerald-400/30 text-emerald-300">
            <DollarSign className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">Daily Exchange Rate</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-200 border border-emerald-500/30 px-2 py-0.5 rounded-full font-mono">
                1 USD = {rate.toLocaleString()} IQD
              </span>
            </div>
            <div className="text-base font-extrabold text-white flex items-center gap-2 mt-0.5">
              <span>$100 = {(rate * 100).toLocaleString()} IQD</span>
              <button 
                onClick={() => setIsEditingRate(!isEditingRate)} 
                className="text-xs font-semibold text-emerald-300 hover:text-white underline underline-offset-2 flex items-center gap-1 ml-1"
                title="Change Dollar Rate"
              >
                <Settings className="w-3.5 h-3.5" />
                {isEditingRate ? 'Close Settings' : 'Edit Rate'}
              </button>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
              isExpanded 
                ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow' 
                : 'bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-200 border-emerald-700/50'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>{isExpanded ? 'Hide Converter' : 'USD ↔ IQD Converter'}</span>
          </button>
        </div>
      </div>

      {/* Edit Rate Drawer */}
      {isEditingRate && (
        <div className="p-4 bg-slate-950/80 border-t border-emerald-500/20 animate-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1">
              <label className="text-xs font-bold text-slate-300 whitespace-nowrap">Market Rate for $100 USD:</label>
              <div className="relative flex-1 max-w-xs">
                <input
                  type="number"
                  value={hundredRateInput}
                  onChange={(e) => handleHundredInputChange(e.target.value)}
                  className="w-full bg-slate-900 border border-emerald-500/40 rounded-xl px-3 py-1.5 text-sm font-bold text-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-400 font-mono"
                  placeholder="e.g. 153000"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-medium">IQD</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs text-slate-400 font-medium">Quick Presets:</span>
              {presets.map(p => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => handleSaveRate(p.value)}
                  className={`text-xs px-2.5 py-1 rounded-lg border font-mono font-medium transition-all ${
                    rate === p.value
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold'
                      : 'bg-slate-900 text-emerald-300 border-emerald-800/60 hover:bg-emerald-950'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Converter Panel */}
      {isExpanded && (
        <div className="p-4 bg-slate-950/90 border-t border-emerald-500/20 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            {/* USD Input */}
            <div>
              <label className="block text-xs font-bold text-emerald-300 mb-1 flex items-center justify-between">
                <span>Amount in USD ($)</span>
                <span className="text-[10px] text-slate-400">US Dollar</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-400 font-bold">$</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={usdVal}
                  onChange={(e) => handleUsdChange(e.target.value)}
                  className="w-full bg-slate-900 border border-emerald-500/40 rounded-xl pl-8 pr-4 py-2 text-base font-bold text-white focus:ring-2 focus:ring-emerald-400 focus:outline-none font-mono"
                  placeholder="Enter USD..."
                />
              </div>
            </div>

            {/* IQD Input */}
            <div>
              <label className="block text-xs font-bold text-teal-300 mb-1 flex items-center justify-between">
                <span>Amount in IQD (د.ع)</span>
                <span className="text-[10px] text-slate-400">Iraqi Dinar</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={iqdVal}
                  onChange={(e) => handleIqdChange(e.target.value)}
                  className="w-full bg-slate-900 border border-teal-500/40 rounded-xl px-4 py-2 pr-14 text-base font-bold text-teal-300 focus:ring-2 focus:ring-teal-400 focus:outline-none font-mono"
                  placeholder="Enter IQD..."
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-teal-400/80">IQD</span>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400">
            <span>
              Result: <strong className="text-white">${usdVal || 0}</strong> = <strong className="text-emerald-400">{(parseFloat(iqdVal) || 0).toLocaleString()} IQD</strong>
            </span>
            <button
              onClick={() => {
                setUsdVal('100');
                setIqdVal((rate * 100).toString());
              }}
              className="text-emerald-400 hover:underline flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
