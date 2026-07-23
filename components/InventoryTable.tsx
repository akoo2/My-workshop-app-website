import React, { useState, useMemo } from 'react';
import { Search, Filter, Plus, Edit2, Trash2, AlertTriangle, CheckCircle2, Minus, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { InventoryItem, StockStatus, PartCategory, UserRole } from '../types';

interface InventoryTableProps {
  items: InventoryItem[];
  onAdd: () => void;
  onEdit: (item: InventoryItem) => void;
  onDelete: (id: string) => void;
  onQuickUpdate: (id: string, updates: Partial<InventoryItem>) => void;
  userRole: UserRole;
}

type SortField = 'name' | 'category' | 'modelCompatibility' | 'quantity' | 'price' | 'location';
type SortDirection = 'asc' | 'desc';

export const InventoryTable: React.FC<InventoryTableProps> = ({ items, onAdd, onEdit, onDelete, onQuickUpdate, userRole }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [copiedRestock, setCopiedRestock] = useState(false);

  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const canDelete = userRole === 'ADMIN' || userRole === 'OWNER' || userRole === 'MANAGER';
  const canEdit = userRole === 'ADMIN' || userRole === 'MANAGER' || userRole === 'OWNER' || userRole === 'TECHNICIAN';
  const showFinances = userRole === 'OWNER' || userRole === 'ADMIN' || userRole === 'MANAGER';

  const handleHeaderClick = (field: SortField) => {
    if (sortField === field) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else {
        setSortField(null);
        setSortDirection('asc');
      }
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 opacity-60 group-hover:opacity-100 transition-opacity ml-1.5 inline-block" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-indigo-600 font-bold ml-1.5 inline-block" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-indigo-600 font-bold ml-1.5 inline-block" />
    );
  };

  const getStockStatus = (item: InventoryItem) => {
    if (item.quantity === 0) return StockStatus.OUT_OF_STOCK;
    if (item.quantity <= item.minStockLevel) return StockStatus.LOW_STOCK;
    return StockStatus.IN_STOCK;
  };

  const filteredItems = useMemo(() => {
    const list = items.filter(item => {
      const matchesSearch = 
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.sku && item.sku.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.supplier && item.supplier.toLowerCase().includes(searchTerm.toLowerCase())) ||
        item.modelCompatibility.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.location.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = categoryFilter === 'ALL' || item.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });

    if (!sortField) return list;

    return [...list].sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      if (typeof valA === 'string') {
        valA = (valA || '').toLowerCase();
        valB = (valB || '').toLowerCase();
        const cmp = valA.localeCompare(valB);
        return sortDirection === 'asc' ? cmp : -cmp;
      }

      if (typeof valA === 'number') {
        valA = valA || 0;
        valB = valB || 0;
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }

      return 0;
    });
  }, [items, searchTerm, categoryFilter, sortField, sortDirection]);

  const lowStockItems = useMemo(() => items.filter(item => item.quantity <= item.minStockLevel), [items]);
  const outOfStockItems = useMemo(() => items.filter(item => item.quantity === 0), [items]);

  const handleCopyRestockList = () => {
    const list = lowStockItems.map(i => 
      `- ${i.name} [SKU: ${i.sku || 'N/A'}] (Qty: ${i.quantity}, Min: ${i.minStockLevel}) - Supplier: ${i.supplier || 'Unknown'}`
    ).join('\n');
    navigator.clipboard.writeText(list);
    setCopiedRestock(true);
    setTimeout(() => setCopiedRestock(false), 2500);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
      {/* Restock Alerts Banner */}
      {(lowStockItems.length > 0) && (
        <div className="mx-6 mt-6 p-4 bg-amber-50/70 border border-amber-200/60 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 animate-in fade-in duration-300">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-100 rounded-lg text-amber-700 mt-0.5">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-950">Restock Center Recommended Actions</h4>
              <p className="text-xs text-amber-700 mt-0.5">
                There are <span className="font-bold text-rose-700">{outOfStockItems.length} out-of-stock</span> parts and <span className="font-bold text-amber-800">{lowStockItems.length - outOfStockItems.length} low-stock</span> parts that require reordering.
              </p>
            </div>
          </div>
          <button 
            onClick={handleCopyRestockList}
            className={`text-xs font-bold px-3 py-2 rounded-lg transition-all border whitespace-nowrap ${
              copiedRestock 
                ? 'bg-emerald-600 text-white border-emerald-500' 
                : 'bg-amber-100 hover:bg-amber-200 text-amber-900 border-amber-300'
            }`}
          >
            {copiedRestock ? '✓ Restock List Copied!' : 'Copy Purchase Order'}
          </button>
        </div>
      )}

      {/* Header & Filters */}
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row gap-4 justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Inventory List</h2>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search SKU, parts, models, vendors..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 w-full md:w-64"
            />
          </div>
          
          <div className="relative">
            <select 
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="pl-4 pr-10 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 appearance-none bg-white cursor-pointer"
            >
              <option value="ALL">All Categories</option>
              {Object.values(PartCategory).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 pointer-events-none" />
          </div>

          <button 
            onClick={onAdd}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add Item
          </button>
        </div>
      </div>

      {/* Table - Hidden on Mobile */}
      <div className="flex-1 overflow-auto hidden md:block">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 text-slate-700 font-semibold sticky top-0 z-10 shadow-sm border-b border-slate-200">
            <tr>
              <th 
                onClick={() => handleHeaderClick('name')} 
                className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors group select-none"
                title="Sort by Part Name"
              >
                <div className="flex items-center">
                  <span>Part & Manufacturer Details</span>
                  {renderSortIcon('name')}
                </div>
              </th>
              <th 
                onClick={() => handleHeaderClick('category')} 
                className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors group select-none"
                title="Sort by Category"
              >
                <div className="flex items-center">
                  <span>Category</span>
                  {renderSortIcon('category')}
                </div>
              </th>
              <th 
                onClick={() => handleHeaderClick('modelCompatibility')} 
                className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors group select-none"
                title="Sort by TV Compatibility"
              >
                <div className="flex items-center">
                  <span>TV Compatibility</span>
                  {renderSortIcon('modelCompatibility')}
                </div>
              </th>
              <th 
                onClick={() => handleHeaderClick('quantity')} 
                className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors group select-none"
                title="Sort by Quantity / Stock Level"
              >
                <div className="flex items-center">
                  <span>Quantity / Status</span>
                  {renderSortIcon('quantity')}
                </div>
              </th>
              <th 
                onClick={() => handleHeaderClick('price')} 
                className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors group select-none"
                title="Sort by Price"
              >
                <div className="flex items-center">
                  <span>{showFinances ? 'Cost / Retail (Margin)' : 'Retail Price'}</span>
                  {renderSortIcon('price')}
                </div>
              </th>
              <th 
                onClick={() => handleHeaderClick('location')} 
                className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors group select-none"
                title="Sort by Workshop Storage Shelf/Bin"
              >
                <div className="flex items-center">
                  <span>Location</span>
                  {renderSortIcon('location')}
                </div>
              </th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredItems.length > 0 ? filteredItems.map((item) => {
              const status = getStockStatus(item);
              const margin = item.costPrice && item.price && item.costPrice > 0 
                ? Math.round(((item.price - item.costPrice) / item.costPrice) * 100)
                : null;
              
              return (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-semibold text-slate-900 text-sm">{item.name}</span>
                      <div className="flex flex-wrap gap-x-2 gap-y-1 items-center text-xs text-slate-400 mt-1">
                        <span className="font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded text-[10px] uppercase font-mono tracking-wider">{item.brand}</span>
                        {item.sku && (
                          <span className="font-mono text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded text-[10px]">
                            SKU: {item.sku}
                          </span>
                        )}
                        {item.supplier && (
                          <span className="text-slate-500 font-medium">
                            • Vendor: {item.supplier}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                      {item.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs">{item.modelCompatibility}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border
                        ${status === StockStatus.IN_STOCK ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : ''}
                        ${status === StockStatus.LOW_STOCK ? 'bg-amber-50 text-amber-700 border-amber-200' : ''}
                        ${status === StockStatus.OUT_OF_STOCK ? 'bg-rose-50 text-rose-700 border-rose-200' : ''}
                      `}>
                        {status === StockStatus.IN_STOCK && <CheckCircle2 className="w-3.5 h-3.5" />}
                        {status === StockStatus.LOW_STOCK && <AlertTriangle className="w-3.5 h-3.5" />}
                        {status === StockStatus.OUT_OF_STOCK && <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />}
                        {status === StockStatus.OUT_OF_STOCK ? 'Out of Stock' : `${item.quantity} units`}
                      </div>
                      
                      {/* Quick Quantity Buttons */}
                      <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
                        <button 
                          onClick={() => onQuickUpdate(item.id, { quantity: Math.max(0, item.quantity - 1) })}
                          className="p-1 hover:bg-white hover:text-rose-600 rounded-md transition-all disabled:opacity-30"
                          disabled={item.quantity <= 0}
                          title="Decrease Stock"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <button 
                          onClick={() => onQuickUpdate(item.id, { quantity: item.quantity + 1 })}
                          className="p-1 hover:bg-white hover:text-emerald-600 rounded-md transition-all"
                          title="Increase Stock"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium">
                    {showFinances ? (
                      <div className="flex flex-col">
                        <span className="text-slate-900 font-semibold">{item.price.toLocaleString()} IQD</span>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
                          <span>Cost: {(item.costPrice || 0).toLocaleString()} IQD</span>
                          {margin !== null && (
                            <span className="text-emerald-600 font-bold bg-emerald-50 px-1 rounded">
                              +{margin}%
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <span className="text-slate-900 font-semibold">{item.price.toLocaleString()} IQD</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    <span className="font-mono text-xs bg-slate-50 px-2 py-1 rounded border border-slate-100">
                      {item.location || 'N/A'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {canEdit && (
                        <button onClick={() => onEdit(item)} className="p-2 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-lg transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                      )}
                      {canDelete && (
                        <button onClick={() => onDelete(item.id)} className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            }) : (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                  <PackageIcon className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                  No inventory items found. Add some stock!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card Grid - Hidden on Desktop */}
      <div className="md:hidden divide-y divide-slate-100 overflow-y-auto flex-1 max-h-[60vh]">
        {filteredItems.length > 0 ? (
          filteredItems.map((item) => {
            const status = getStockStatus(item);
            const margin = item.costPrice && item.price && item.costPrice > 0 
              ? Math.round(((item.price - item.costPrice) / item.costPrice) * 100)
              : null;
            return (
              <div key={item.id} className="p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-slate-900 text-sm">{item.name}</h3>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      <span className="font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded text-[10px] uppercase font-mono tracking-wider">{item.brand}</span>
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-800">
                        {item.category}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-900 font-bold text-sm block">{item.price.toLocaleString()} IQD</span>
                    {showFinances && item.costPrice && (
                      <span className="text-[10px] text-slate-400 block">Cost: {item.costPrice.toLocaleString()} IQD</span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-lg text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">SKU</span>
                    <span className="font-mono text-slate-700 font-medium">{item.sku || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Location</span>
                    <span className="font-mono text-slate-700 font-medium">{item.location || 'N/A'}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">TV Compatibility</span>
                    <span className="text-slate-700 font-medium text-[11px] truncate block">{item.modelCompatibility}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2">
                    <div className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border
                      ${status === StockStatus.IN_STOCK ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : ''}
                      ${status === StockStatus.LOW_STOCK ? 'bg-amber-50 text-amber-700 border-amber-200' : ''}
                      ${status === StockStatus.OUT_OF_STOCK ? 'bg-rose-50 text-rose-700 border-rose-200' : ''}
                    `}>
                      {status === StockStatus.OUT_OF_STOCK ? 'Out of Stock' : `${item.quantity} units`}
                    </div>

                    {/* Touch friendly Quick Qty adjusters (at least 44px hit-box) */}
                    <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200 ml-1">
                      <button 
                        onClick={() => onQuickUpdate(item.id, { quantity: Math.max(0, item.quantity - 1) })}
                        className="p-1.5 hover:bg-white hover:text-rose-600 rounded-md transition-all disabled:opacity-30 min-w-[28px] min-h-[28px] flex items-center justify-center"
                        disabled={item.quantity <= 0}
                        title="Decrease Stock"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => onQuickUpdate(item.id, { quantity: item.quantity + 1 })}
                        className="p-1.5 hover:bg-white hover:text-emerald-600 rounded-md transition-all min-w-[28px] min-h-[28px] flex items-center justify-center"
                        title="Increase Stock"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {canEdit && (
                      <button onClick={() => onEdit(item)} className="p-2 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 rounded-lg border border-slate-200 transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}
                    {canDelete && (
                      <button onClick={() => onDelete(item.id)} className="p-2 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-lg border border-slate-200 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="px-6 py-12 text-center text-slate-400">
            <PackageIcon className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            No inventory items found. Add some stock!
          </div>
        )}
      </div>
    </div>
  );
};

const PackageIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
  </svg>
);