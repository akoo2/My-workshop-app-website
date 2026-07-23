import React, { useState, useEffect } from 'react';
import { X, Loader2, Plus, Minus, ScanBarcode, Sparkles, DollarSign, Calculator, ArrowRightLeft, Percent, Check } from 'lucide-react';
import { InventoryItem, PartCategory } from '../types';
import { BRANDS } from '../constants';
import { BarcodeScannerModal } from './BarcodeScannerModal';
import { getDollarExchangeRate, convertUsdToIqd, convertIqdToUsd, formatIqd, formatUsd } from '../services/currencyService';

interface InventoryFormProps {
  onClose: () => void;
  onSubmit: (item: any) => Promise<void>;
  initialData?: InventoryItem;
}

export const InventoryForm: React.FC<InventoryFormProps> = ({ onClose, onSubmit, initialData }) => {
  const dollarRate = getDollarExchangeRate();

  // Currency selection: 'IQD' or 'USD'
  const [currency, setCurrency] = useState<'IQD' | 'USD'>(initialData?.currency || 'IQD');

  // String state for numeric inputs to fix the "unremovable 0" bug
  const [costPriceStr, setCostPriceStr] = useState<string>(
    initialData && initialData.costPrice !== undefined && initialData.costPrice !== 0
      ? initialData.costPrice.toString()
      : ''
  );
  const [priceStr, setPriceStr] = useState<string>(
    initialData && initialData.price !== undefined && initialData.price !== 0
      ? initialData.price.toString()
      : ''
  );
  const [quantityStr, setQuantityStr] = useState<string>(
    initialData?.quantity !== undefined ? initialData.quantity.toString() : '1'
  );
  const [minStockLevelStr, setMinStockLevelStr] = useState<string>(
    initialData?.minStockLevel !== undefined ? initialData.minStockLevel.toString() : '2'
  );

  const [formData, setFormData] = useState<Partial<InventoryItem>>(() => {
    if (initialData) {
      return {
        sku: '',
        supplier: '',
        location: '',
        ...initialData
      };
    }
    return {
      name: '',
      brand: 'Samsung',
      modelCompatibility: '',
      category: PartCategory.MAINBOARD,
      location: '',
      sku: '',
      supplier: ''
    };
  });

  const [isCustomBrand, setIsCustomBrand] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  // Initialize brand mode
  useEffect(() => {
    if (initialData && initialData.brand && !BRANDS.includes(initialData.brand)) {
      setIsCustomBrand(true);
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleBrandSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value === 'OTHER_CUSTOM') {
      setIsCustomBrand(true);
      setFormData(prev => ({ ...prev, brand: '' }));
    } else {
      setIsCustomBrand(false);
      setFormData(prev => ({ ...prev, brand: value }));
    }
  };

  const adjustQuantity = (delta: number) => {
    const current = parseInt(quantityStr) || 0;
    const updated = Math.max(0, current + delta);
    setQuantityStr(updated.toString());
  };

  // Smart suggestions helper lists based on category
  const getSmartNameSuggestions = () => {
    const cat = formData.category || PartCategory.MAINBOARD;
    const brand = formData.brand || 'Samsung';
    
    switch (cat) {
      case PartCategory.MAINBOARD:
        return [
          `${brand} Smart TV Mainboard BN94-15302E`,
          `${brand} 55" 4K Mainboard EAX64905301`,
          `${brand} Android TV Motherboard`,
          `${brand} FHD Universal Mainboard`
        ];
      case PartCategory.POWER_SUPPLY:
        return [
          `${brand} PSU Board L40E5_DSM`,
          `${brand} Power Board EAX64905301`,
          `${brand} High Voltage Power Module`,
          `Universal TV Power Supply 14-24 inch`
        ];
      case PartCategory.T_CON_BOARD:
        return [
          `${brand} 4K T-Con Board RUNTK5351TP`,
          `${brand} UHD T-Con 6870C-0532A`,
          `${brand} Logic Control Board BN96`
        ];
      case PartCategory.LED_STRIP:
        return [
          `${brand} 43" Backlight LED Strips (3V Set)`,
          `${brand} 55" Edge-lit LED Array (6V)`,
          `${brand} Direct-lit Backlight Kit (12 Strips)`
        ];
      case PartCategory.SCREEN_COF:
        return [
          `COF Tab IC NT39567H-C5202A`,
          `Gate Driver COF EK77409`,
          `Novatek Panel COF Flex Tape`,
          `Source Driver COF Tape IC`
        ];
      case PartCategory.SCREEN_PANEL:
        return [
          `${brand} 55" 4K UHD Glass Panel`,
          `${brand} 43" FHD Screen Replacement`,
          `${brand} OLED Panel Assembly`
        ];
      default:
        return [
          `${brand} High Quality TV Component`,
          `${brand} Replacement Part`
        ];
    }
  };

  const smartModelSuggestions = [
    'UE50TU7100', 'UN65NU7100', '42LN5400', 'OLED55C9', '43LF621U19', 'KDL-50W800C', '55AU7000'
  ];

  // Profit & Markup Calculations
  const costVal = parseFloat(costPriceStr) || 0;
  const retailVal = parseFloat(priceStr) || 0;

  const calculateMarkup = (multiplier: number) => {
    if (costVal > 0) {
      let target = costVal * multiplier;
      if (currency === 'IQD') {
        // Round to nearest 250 or 1,000 IQD for local convenience
        target = Math.round(target / 250) * 250;
      } else {
        // Round to 2 decimals or $1 for USD
        target = Math.round(target * 2) / 2; // e.g. .50 rounding
      }
      setPriceStr(target.toString());
    }
  };

  const handleCurrencyToggle = (newCurr: 'IQD' | 'USD') => {
    if (newCurr === currency) return;

    // Optional auto-conversion of current input prices
    if (costVal > 0) {
      if (newCurr === 'USD' && currency === 'IQD') {
        setCostPriceStr(convertIqdToUsd(costVal, dollarRate).toString());
      } else if (newCurr === 'IQD' && currency === 'USD') {
        setCostPriceStr(convertUsdToIqd(costVal, dollarRate).toString());
      }
    }

    if (retailVal > 0) {
      if (newCurr === 'USD' && currency === 'IQD') {
        setPriceStr(convertIqdToUsd(retailVal, dollarRate).toString());
      } else if (newCurr === 'IQD' && currency === 'USD') {
        setPriceStr(convertUsdToIqd(retailVal, dollarRate).toString());
      }
    }

    setCurrency(newCurr);
  };

  const profit = retailVal - costVal;
  const marginPercent = costVal > 0 ? Math.round((profit / costVal) * 100) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const parsedCost = parseFloat(costPriceStr) || 0;
    const parsedPrice = parseFloat(priceStr) || 0;
    const parsedQty = parseInt(quantityStr) || 0;
    const parsedMinStock = parseInt(minStockLevelStr) || 0;

    const finalData = {
      ...formData,
      quantity: parsedQty,
      minStockLevel: parsedMinStock,
      costPrice: parsedCost,
      price: parsedPrice,
      currency: currency
    };

    await onSubmit(finalData);
    setLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50 rounded-t-2xl">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {initialData ? 'Edit TV Part' : 'Add New TV Part'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Smart Inventory Assistant with dual USD/IQD pricing
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200/60 rounded-full transition-colors text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Part Name & Smart Suggestions */}
              <div className="col-span-2 space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-sm font-semibold text-slate-700">
                    Part Name / Description <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-xs text-indigo-600 font-medium flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    Smart Auto-Suggestions
                  </span>
                </div>
                <input 
                  required 
                  name="name" 
                  value={formData.name || ''} 
                  onChange={handleChange} 
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium text-slate-900" 
                  placeholder="e.g. Mainboard BN94-15302E for Samsung" 
                />

                {/* Clickable Smart Name Chips */}
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  <span className="text-[11px] text-slate-400 font-semibold mr-1">Quick Suggestions:</span>
                  {getSmartNameSuggestions().map((suggestion, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, name: suggestion }))}
                      className="text-xs bg-indigo-50/80 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/60 px-2.5 py-1 rounded-lg transition-all font-medium text-left truncate max-w-xs"
                      title="Click to apply name"
                    >
                      + {suggestion}
                    </button>
                  ))}
                </div>
              </div>

              {/* Brand Selection with Custom Brand Input */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">TV Brand / Manufacturer</label>
                {isCustomBrand ? (
                  <div className="flex gap-2">
                    <input 
                      autoFocus
                      type="text" 
                      name="brand" 
                      value={formData.brand || ''} 
                      onChange={handleChange} 
                      className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500" 
                      placeholder="Type custom brand..."
                    />
                    <button 
                      type="button" 
                      onClick={() => { setIsCustomBrand(false); setFormData(p => ({...p, brand: BRANDS[0]})); }}
                      className="px-3 py-2 text-slate-500 hover:bg-slate-100 rounded-xl text-xs font-semibold"
                      title="Back to dropdown"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <select 
                    value={formData.brand || 'Samsung'} 
                    onChange={handleBrandSelectChange} 
                    className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 bg-white font-medium text-slate-800"
                  >
                    {BRANDS.map(b => <option key={b} value={b}>{b}</option>)}
                    <option value="OTHER_CUSTOM">+ Other / Custom Brand...</option>
                  </select>
                )}
              </div>

              {/* Component Category */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Component Type</label>
                <select 
                  name="category" 
                  value={formData.category || PartCategory.MAINBOARD} 
                  onChange={handleChange} 
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 bg-white font-medium text-slate-800"
                >
                  {Object.values(PartCategory).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Model Compatibility & Smart Tags */}
              <div className="col-span-2 md:col-span-1 space-y-1">
                <label className="block text-sm font-semibold text-slate-700">Model Compatibility</label>
                <input 
                  name="modelCompatibility" 
                  value={formData.modelCompatibility || ''} 
                  onChange={handleChange} 
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 font-mono text-sm" 
                  placeholder="e.g. UE55TU8000, 43LF621U19" 
                />
                <div className="flex items-center gap-1 flex-wrap pt-0.5">
                  <span className="text-[10px] text-slate-400 font-medium">Popular:</span>
                  {smartModelSuggestions.slice(0, 4).map(mod => (
                    <button
                      key={mod}
                      type="button"
                      onClick={() => setFormData(p => ({
                        ...p,
                        modelCompatibility: p.modelCompatibility ? `${p.modelCompatibility}, ${mod}` : mod
                      }))}
                      className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono px-1.5 py-0.5 rounded transition-colors"
                    >
                      + {mod}
                    </button>
                  ))}
                </div>
              </div>

              {/* Part SKU / Barcode Scanner */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Part SKU / Barcode</label>
                <div className="flex gap-2">
                  <input 
                    name="sku" 
                    value={formData.sku || ''} 
                    onChange={handleChange} 
                    className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 font-mono text-sm" 
                    placeholder="Scan or enter SKU..." 
                  />
                  <button
                    type="button"
                    onClick={() => setIsScannerOpen(true)}
                    className="px-3 bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 font-semibold rounded-xl transition-colors flex items-center gap-1 shrink-0 text-xs"
                    title="Scan Part Barcode"
                  >
                    <ScanBarcode className="w-4 h-4" />
                    <span>Scan</span>
                  </button>
                </div>
              </div>

              {/* Bin Location */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Workshop Bin / Shelf Location</label>
                <input 
                  name="location" 
                  value={formData.location || ''} 
                  onChange={handleChange} 
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 font-medium" 
                  placeholder="e.g. Shelf A-12, Bin 4" 
                />
              </div>

              {/* Vendor / Supplier */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Supplier / Vendor</label>
                <input 
                  name="supplier" 
                  value={formData.supplier || ''} 
                  onChange={handleChange} 
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 font-medium" 
                  placeholder="e.g. Baghdad Parts Co." 
                />
              </div>

              {/* Quantity and Min Stock Controls */}
              <div className="grid grid-cols-2 gap-4 col-span-2 md:col-span-1">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Stock Quantity</label>
                  <div className="flex items-center">
                    <button 
                      type="button" 
                      onClick={() => adjustQuantity(-1)}
                      className="w-10 h-[42px] flex items-center justify-center border border-r-0 border-slate-300 rounded-l-xl bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input 
                      required 
                      type="number" 
                      min="0" 
                      value={quantityStr} 
                      onChange={(e) => setQuantityStr(e.target.value)} 
                      className="w-full border-y border-slate-300 px-2 py-2.5 text-center focus:ring-0 focus:border-slate-300 z-10 font-bold text-slate-800" 
                    />
                    <button 
                      type="button" 
                      onClick={() => adjustQuantity(1)}
                      className="w-10 h-[42px] flex items-center justify-center border border-l-0 border-slate-300 rounded-r-xl bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Low Stock Limit</label>
                  <input 
                    type="number" 
                    min="0" 
                    value={minStockLevelStr} 
                    onChange={(e) => setMinStockLevelStr(e.target.value)} 
                    className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 font-semibold text-slate-800" 
                  />
                </div>
              </div>

              {/* CURRENCY & PRICING SECTION */}
              <div className="col-span-2 bg-gradient-to-br from-indigo-50/60 to-slate-50 border border-indigo-100 p-5 rounded-2xl space-y-4">
                
                {/* Currency Selection Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-indigo-950 flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-emerald-600" />
                      Part Financials & Currency Setting
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Current Rate: <strong className="text-slate-800 font-mono">$100 = {(dollarRate * 100).toLocaleString()} IQD</strong>
                    </p>
                  </div>

                  {/* Currency Toggle Buttons ($ USD vs IQD) */}
                  <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 shadow-sm">
                    <button
                      type="button"
                      onClick={() => handleCurrencyToggle('IQD')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                        currency === 'IQD'
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <span>🇮🇶 IQD (د.ع)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCurrencyToggle('USD')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                        currency === 'USD'
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <span>💵 USD ($)</span>
                    </button>
                  </div>
                </div>

                {/* Price Inputs Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Cost Price */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                      <span>Cost Price ({currency === 'USD' ? '$ USD' : 'IQD'})</span>
                      <span className="text-[10px] text-slate-400 font-normal">Supplier Cost</span>
                    </label>
                    <div className="relative">
                      <input 
                        type="number" 
                        min="0" 
                        step="any" 
                        value={costPriceStr} 
                        onChange={(e) => setCostPriceStr(e.target.value)} 
                        className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 font-bold text-slate-900 pr-16 bg-white" 
                        placeholder={currency === 'USD' ? '0.00' : '0'} 
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                        {currency}
                      </span>
                    </div>

                    {/* Live Conversion Hint */}
                    {costVal > 0 && (
                      <p className="text-[11px] text-slate-500 mt-1 font-mono">
                        ≈ {currency === 'USD' ? formatIqd(convertUsdToIqd(costVal, dollarRate)) : formatUsd(convertIqdToUsd(costVal, dollarRate))}
                      </p>
                    )}
                  </div>

                  {/* Retail Price */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                      <span>Selling / Retail Price ({currency === 'USD' ? '$ USD' : 'IQD'})</span>
                      <span className="text-[10px] text-indigo-600 font-semibold">Customer Price</span>
                    </label>
                    <div className="relative">
                      <input 
                        type="number" 
                        min="0" 
                        step="any" 
                        value={priceStr} 
                        onChange={(e) => setPriceStr(e.target.value)} 
                        className="w-full border border-indigo-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 font-extrabold text-indigo-700 pr-16 bg-white" 
                        placeholder={currency === 'USD' ? '0.00' : '0'} 
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-indigo-600">
                        {currency}
                      </span>
                    </div>

                    {/* Live Conversion Hint */}
                    {retailVal > 0 && (
                      <p className="text-[11px] text-indigo-600 mt-1 font-mono font-semibold">
                        ≈ {currency === 'USD' ? formatIqd(convertUsdToIqd(retailVal, dollarRate)) : formatUsd(convertIqdToUsd(retailVal, dollarRate))}
                      </p>
                    )}
                  </div>
                </div>

                {/* Smart Markup Calculator Assistant */}
                <div className="bg-white/80 border border-indigo-100 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                      <Calculator className="w-3.5 h-3.5 text-indigo-600" />
                      Smart Margin Calculator:
                    </span>
                    {costVal > 0 && retailVal > 0 && (
                      <span className={`text-xs font-extrabold px-2 py-0.5 rounded ${
                        profit >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        Profit: {currency === 'USD' ? formatUsd(profit) : formatIqd(profit)} ({marginPercent}%)
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[11px] text-slate-400 font-medium">Quick Markup:</span>
                    <button
                      type="button"
                      onClick={() => calculateMarkup(1.2)}
                      disabled={costVal <= 0}
                      className="text-xs bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 px-2.5 py-1 rounded-lg border border-slate-200 transition-all font-medium disabled:opacity-40"
                    >
                      +20%
                    </button>
                    <button
                      type="button"
                      onClick={() => calculateMarkup(1.3)}
                      disabled={costVal <= 0}
                      className="text-xs bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 px-2.5 py-1 rounded-lg border border-slate-200 transition-all font-medium disabled:opacity-40"
                    >
                      +30%
                    </button>
                    <button
                      type="button"
                      onClick={() => calculateMarkup(1.5)}
                      disabled={costVal <= 0}
                      className="text-xs bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 px-2.5 py-1 rounded-lg border border-slate-200 transition-all font-medium disabled:opacity-40"
                    >
                      +50%
                    </button>
                    <button
                      type="button"
                      onClick={() => calculateMarkup(2.0)}
                      disabled={costVal <= 0}
                      className="text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-lg transition-all font-bold disabled:opacity-40"
                    >
                      Double (+100%)
                    </button>
                  </div>
                </div>

              </div>

            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
              <button 
                type="button" 
                onClick={onClose} 
                className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={loading} 
                className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-colors disabled:opacity-70 flex items-center gap-2 shadow-lg shadow-indigo-600/20"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {initialData ? 'Update Part' : 'Add Part to Stock'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <BarcodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScan={(scanned) => {
          setFormData(prev => ({ ...prev, sku: scanned }));
        }}
        title="Scan TV Part Barcode / SKU"
      />
    </div>
  );
};
