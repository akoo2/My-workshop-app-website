import React, { useState, useEffect } from 'react';
import { X, Loader2, Plus, Minus, ScanBarcode } from 'lucide-react';
import { InventoryItem, PartCategory } from '../types';
import { BRANDS } from '../constants';
import { BarcodeScannerModal } from './BarcodeScannerModal';

interface InventoryFormProps {
  onClose: () => void;
  onSubmit: (item: any) => Promise<void>;
  initialData?: InventoryItem;
}

export const InventoryForm: React.FC<InventoryFormProps> = ({ onClose, onSubmit, initialData }) => {
  const [formData, setFormData] = useState<Partial<InventoryItem>>(() => {
    if (initialData) {
      return {
        sku: '',
        supplier: '',
        costPrice: 0,
        ...initialData
      };
    }
    return {
      name: '',
      brand: 'Samsung',
      modelCompatibility: '',
      category: PartCategory.MAINBOARD,
      quantity: 1,
      minStockLevel: 2,
      location: '',
      price: 0,
      costPrice: 0,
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
      [name]: name === 'quantity' || name === 'minStockLevel' || name === 'price' || name === 'costPrice' ? Number(value) : value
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
    setFormData(prev => ({
      ...prev,
      quantity: Math.max(0, (prev.quantity || 0) + delta)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await onSubmit(formData);
    setLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">
            {initialData ? 'Edit TV Part' : 'Add New TV Part'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-6">

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Part Name / Description</label>
                <input required name="name" value={formData.name} onChange={handleChange} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" placeholder="e.g. Mainboard for Samsung TU8000" />
              </div>

              {/* Brand Selection with Manual Option */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">TV Brand / Manufacturer</label>
                {isCustomBrand ? (
                  <div className="flex gap-2">
                    <input 
                      autoFocus
                      type="text" 
                      name="brand" 
                      value={formData.brand} 
                      onChange={handleChange} 
                      className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500" 
                      placeholder="Type brand name..."
                    />
                    <button 
                      type="button" 
                      onClick={() => { setIsCustomBrand(false); setFormData(p => ({...p, brand: BRANDS[0]})); }}
                      className="px-3 py-2 text-slate-500 hover:bg-slate-100 rounded-lg text-sm"
                      title="Back to list"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <select 
                    value={formData.brand} 
                    onChange={handleBrandSelectChange} 
                    className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500"
                  >
                    {BRANDS.map(b => <option key={b} value={b}>{b}</option>)}
                    <option value="OTHER_CUSTOM">+ Other / Knockoff...</option>
                  </select>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Component Type</label>
                <select name="category" value={formData.category} onChange={handleChange} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500">
                  {Object.values(PartCategory).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">TV Model Compatibility</label>
                <input name="modelCompatibility" value={formData.modelCompatibility} onChange={handleChange} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500" placeholder="e.g. UE55TU8000, 43LF621U19" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Part SKU / Barcode</label>
                <div className="flex gap-2">
                  <input name="sku" value={formData.sku || ''} onChange={handleChange} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 font-mono text-sm" placeholder="Scan barcode or type..." />
                  <button
                    type="button"
                    onClick={() => setIsScannerOpen(true)}
                    className="px-3 bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 font-semibold rounded-lg transition-colors flex items-center gap-1 shrink-0"
                    title="Scan Part Barcode"
                  >
                    <ScanBarcode className="w-4 h-4" />
                    <span className="text-xs">Scan</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Location / Bin</label>
                <input name="location" value={formData.location} onChange={handleChange} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500" placeholder="e.g. A-12" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Supplier / Vendor</label>
                <input name="supplier" value={formData.supplier} onChange={handleChange} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500" placeholder="e.g. Apex Electronics Co." />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Quantity</label>
                  <div className="flex items-center">
                    <button 
                      type="button" 
                      onClick={() => adjustQuantity(-1)}
                      className="w-10 h-[42px] flex items-center justify-center border border-r-0 border-slate-300 rounded-l-lg bg-slate-50 hover:bg-slate-100 active:bg-slate-200 text-slate-600 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input 
                      required 
                      type="number" 
                      min="0" 
                      name="quantity" 
                      value={formData.quantity} 
                      onChange={handleChange} 
                      className="w-full border-y border-slate-300 px-2 py-2.5 text-center focus:ring-0 focus:border-slate-300 z-10" 
                    />
                    <button 
                      type="button" 
                      onClick={() => adjustQuantity(1)}
                      className="w-10 h-[42px] flex items-center justify-center border border-l-0 border-slate-300 rounded-r-lg bg-slate-50 hover:bg-slate-100 active:bg-slate-200 text-slate-600 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Min Stock</label>
                  <input type="number" min="0" name="minStockLevel" value={formData.minStockLevel} onChange={handleChange} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 col-span-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Cost Price (IQD)</label>
                  <input type="number" min="0" step="1" name="costPrice" value={formData.costPrice || 0} onChange={handleChange} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 font-medium text-slate-800" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Retail Price (IQD)</label>
                  <input type="number" min="0" step="1" name="price" value={formData.price} onChange={handleChange} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 font-bold text-indigo-700" />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
              <button type="button" onClick={onClose} className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition-colors">Cancel</button>
              <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-70 flex items-center gap-2">
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {initialData ? 'Update Part' : 'Add Part'}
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