import React from 'react';
import { InventoryItem, StockStatus, PartCategory, RepairRecord, UserRole } from '../types';
import { StatCard } from './StatCard';
import { Package, AlertTriangle, DollarSign, Activity, Wrench, Lock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DashboardProps {
  items: InventoryItem[];
  repairs: RepairRecord[];
  userRole: UserRole;
}

export const Dashboard: React.FC<DashboardProps> = ({ items, repairs, userRole }) => {
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const lowStockCount = items.filter(item => item.quantity <= item.minStockLevel && item.quantity > 0).length;
  const outOfStockCount = items.filter(item => item.quantity === 0).length;

  // Calculate Repair Profit (Sum of price for Completed or Picked Up repairs)
  const totalRepairProfit = repairs
    .filter(r => r.status === 'Completed' || r.status === 'Picked Up')
    .reduce((acc, r) => acc + r.price, 0);

  // Prepare chart data: Count by Category
  const categoryData = Object.values(PartCategory).map(cat => ({
    name: cat,
    value: items.filter(i => i.category === cat).reduce((acc, i) => acc + i.quantity, 0)
  })).filter(d => d.value > 0);

  const COLORS = ['#4f46e5', '#818cf8', '#6366f1', '#a5b4fc', '#c7d2fe', '#e0e7ff'];

  const canViewFinancials = userRole === 'ADMIN' || userRole === 'MANAGER' || userRole === 'OWNER';

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Stock" 
          value={totalItems} 
          icon={Package} 
          trend="+12% from last month" 
          trendUp={true} 
        />
        
        {canViewFinancials ? (
          <StatCard 
            title="Repair Profit" 
            value={`${totalRepairProfit.toLocaleString()} IQD`} 
            icon={Wrench} 
            colorClass="bg-emerald-50 border-emerald-100"
            trend="Total revenue realized"
            trendUp={true}
          />
        ) : (
          <div className="bg-slate-50 p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-center flex-col text-center opacity-70">
            <div className="bg-slate-200 p-3 rounded-full mb-3">
              <Lock className="w-6 h-6 text-slate-400" />
            </div>
            <h3 className="text-slate-500 font-bold">Financials Restricted</h3>
            <p className="text-xs text-slate-400 mt-1">Clearance Level Too Low</p>
          </div>
        )}

        <StatCard 
          title="Low Stock Alerts" 
          value={lowStockCount} 
          icon={AlertTriangle} 
          trend={`${lowStockCount} items need reorder`}
          trendUp={false}
          colorClass="bg-amber-50 border-amber-100"
        />
        <StatCard 
          title="Out of Stock" 
          value={outOfStockCount} 
          icon={Activity} 
          trend="Critical attention needed"
          trendUp={false}
          colorClass="bg-rose-50 border-rose-100"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Stock Distribution by Category</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f1f5f9'}}
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity / Low Stock List */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Reorder Recommendations</h3>
          <div className="space-y-4">
            {items.filter(i => i.quantity <= i.minStockLevel).slice(0, 5).map(item => (
              <div key={item.id} className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors">
                <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-5 h-5 text-rose-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{item.name}</p>
                  <p className="text-xs text-slate-500">Only {item.quantity} left (Min: {item.minStockLevel})</p>
                </div>
                {canViewFinancials && (
                  <button className="text-xs font-medium text-indigo-600 hover:text-indigo-800">
                    Order
                  </button>
                )}
              </div>
            ))}
            {items.filter(i => i.quantity <= i.minStockLevel).length === 0 && (
              <p className="text-sm text-slate-400 text-center py-8">Stock levels look good!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};