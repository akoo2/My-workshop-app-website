import React, { useState, useMemo } from 'react';
import { Search, Filter, Plus, Edit2, Trash2, AlertTriangle, CheckCircle2, Minus } from 'lucide-react';
import { InventoryItem, StockStatus, PartCategory, UserRole } from '../types';

interface InventoryTableProps {
  items: InventoryItem[];
  onAdd: () => void;
  onEdit: (item: InventoryItem) => void;
  onDelete: (id: string) => void;
  onQuickUpdate: (id: string, updates: Partial<InventoryItem>) => void;
  userRole: UserRole;
}

export const InventoryTable: React.FC<InventoryTableProps> = ({ items, onAdd, onEdit, onDelete, onQuickUpdate, userRole }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const canDelete = userRole === 'ADMIN' || userRole === 'OWNER';
  const canEdit = userRole === 'ADMIN' || userRole === 'MANAGER' || userRole === 'OWNER';

  const getStockStatus = (item: InventoryItem) => {
    if (item.quantity === 0) return StockStatus.OUT_OF_STOCK;
    if (item.quantity <= item.minStockLevel) return StockStatus.LOW_STOCK;
    return StockStatus.IN_STOCK;
  };

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = 
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.modelCompatibility.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.location.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = categoryFilter === 'ALL' || item.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [items, searchTerm, categoryFilter]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
      {/* Header & Filters */}
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row gap-4 justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Inventory List</h2>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search parts, models..." 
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

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 text-slate-700 font-semibold sticky top-0 z-10 shadow-sm">
            <tr>
              <th className="px-6 py-4">Part Details</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Compatibility</th>
              <th className="px-6 py-4">Stock Status</th>
              <th className="px-6 py-4">Location</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredItems.length > 0 ? filteredItems.map((item) => {
              const status = getStockStatus(item);
              return (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-medium text-slate-900">{item.name}</span>
                      <span className="text-xs text-slate-400">{item.brand} • {item.price.toLocaleString()} IQD</span>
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
                        {status === StockStatus.OUT_OF_STOCK && <AlertTriangle className="w-3.5 h-3.5" />}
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
                  <td className="px-6 py-4 text-slate-500">{item.location}</td>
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
                <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                  <PackageIcon className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                  No inventory items found. Add some stock!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const PackageIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
  </svg>
);