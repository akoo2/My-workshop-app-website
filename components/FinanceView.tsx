import React, { useState, useMemo } from 'react';
import { RepairRecord, InventoryItem, PartCategory } from '../types';
import { 
  Banknote, 
  TrendingUp, 
  DollarSign, 
  Package, 
  Clock, 
  Layers, 
  Tv, 
  Sparkles, 
  Calendar,
  AlertCircle
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  BarChart, 
  Bar, 
  Cell, 
  PieChart, 
  Pie, 
  Legend 
} from 'recharts';

interface FinanceViewProps {
  repairs: RepairRecord[];
  inventory: InventoryItem[];
}

export const FinanceView: React.FC<FinanceViewProps> = ({ repairs, inventory }) => {
  const [useSimulator, setUseSimulator] = useState<boolean>(false);
  const [timeRange, setTimeRange] = useState<'30days' | '6months'>('30days');

  // Realistic mock data generator for demonstration
  const simulatedData = useMemo(() => {
    const today = new Date();
    
    // Monthly data for last 6 months
    const monthlyTrend = [
      { name: 'Jan 2026', revenue: 4200, repairsCount: 18, expense: 1200 },
      { name: 'Feb 2026', revenue: 5100, repairsCount: 22, expense: 1450 },
      { name: 'Mar 2026', revenue: 4800, repairsCount: 20, expense: 1300 },
      { name: 'Apr 2026', revenue: 6300, repairsCount: 27, expense: 1800 },
      { name: 'May 2026', revenue: 7200, repairsCount: 31, expense: 2100 },
      { name: 'Jun 2026', revenue: 8600, repairsCount: 36, expense: 2550 },
    ];

    // Daily data for last 15 days
    const dailyTrend = Array.from({ length: 15 }).map((_, i) => {
      const date = new Date();
      date.setDate(today.getDate() - (14 - i));
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      // Generate some variance
      const seed = (i * 37) % 13;
      const revenue = seed === 0 ? 0 : 250 + seed * 45;
      const repairsCount = seed === 0 ? 0 : 1 + (seed % 3);
      return { name: dateStr, revenue, repairsCount };
    });

    // Brand revenue
    const brandData = [
      { name: 'Samsung', value: 3400 },
      { name: 'LG', value: 2800 },
      { name: 'Sony', value: 1600 },
      { name: 'Toshiba', value: 950 },
      { name: 'Phillips', value: 600 },
      { name: 'Other', value: 450 },
    ];

    // Repair Type Performance
    const typeData = [
      { name: 'LED Backlight', revenue: 3800, count: 18 },
      { name: 'Mainboard Replacement', revenue: 2900, count: 12 },
      { name: 'Power Supply Repair', revenue: 1650, count: 11 },
      { name: 'Screen COF Bonding', revenue: 2100, count: 7 },
      { name: 'T-Con Board Swap', revenue: 850, count: 6 },
    ];

    return { monthlyTrend, dailyTrend, brandData, typeData };
  }, []);

  // Compute metrics based on active dataset (real or simulated)
  const isDatabaseEmpty = repairs.length === 0;
  const activeRepairs = useSimulator ? [] : repairs;
  const activeInventory = useSimulator ? [] : inventory;

  // Real Database calculations
  const realMetrics = useMemo(() => {
    const completedRepairs = activeRepairs.filter(r => r.status === 'Completed' || r.status === 'Picked Up');
    const totalRev = completedRepairs.reduce((sum, r) => sum + (r.price || 0), 0);
    const avgValue = completedRepairs.length > 0 ? totalRev / completedRepairs.length : 0;
    
    // WIP (Work in Progress) Revenue potential
    const wipRepairs = activeRepairs.filter(r => r.status === 'Pending' || r.status === 'In Progress');
    const wipPotential = wipRepairs.reduce((sum, r) => sum + (r.price || 0), 0);

    const assetValue = activeInventory.reduce((sum, i) => sum + (i.price * i.quantity), 0);

    // Grouping for Daily Real trends (last 15 days received date)
    const today = new Date();
    const dailyMap: Record<string, { revenue: number, count: number }> = {};
    for (let i = 14; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const key = d.toISOString().split('T')[0]; // YYYY-MM-DD
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dailyMap[key] = { label, revenue: 0, count: 0 };
    }

    // Populate daily real data
    completedRepairs.forEach(r => {
      const dateKey = r.dateCompleted ? r.dateCompleted.split('T')[0] : r.dateReceived.split('T')[0];
      if (dailyMap[dateKey]) {
        dailyMap[dateKey].revenue += r.price || 0;
        dailyMap[dateKey].count += 1;
      }
    });

    const realDailyTrend = Object.keys(dailyMap).sort().map(k => ({
      name: dailyMap[k].label,
      revenue: dailyMap[k].revenue,
      repairsCount: dailyMap[k].count
    }));

    // Grouping for Monthly Real trends (group by Year-Month)
    const monthlyMap: Record<string, { revenue: number, count: number }> = {};
    completedRepairs.forEach(r => {
      const date = new Date(r.dateCompleted || r.dateReceived);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const label = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      if (!monthlyMap[key]) {
        monthlyMap[key] = { label, revenue: 0, count: 0 };
      }
      monthlyMap[key].revenue += r.price || 0;
      monthlyMap[key].count += 1;
    });

    const realMonthlyTrend = Object.keys(monthlyMap).sort().map(k => ({
      name: monthlyMap[k].label,
      revenue: monthlyMap[k].revenue,
      repairsCount: monthlyMap[k].count
    }));

    // Brand distribution
    const brandMap: Record<string, number> = {};
    completedRepairs.forEach(r => {
      // Basic model extraction
      const model = r.deviceModel.toUpperCase();
      let detectedBrand = 'Other';
      if (model.includes('SAMSUNG')) detectedBrand = 'Samsung';
      else if (model.includes('LG')) detectedBrand = 'LG';
      else if (model.includes('SONY')) detectedBrand = 'Sony';
      else if (model.includes('TOSHIBA')) detectedBrand = 'Toshiba';
      else if (model.includes('PHILIPS') || model.includes('PHILLIPS')) detectedBrand = 'Phillips';
      else if (model.includes('HISENSE')) detectedBrand = 'Hisense';

      brandMap[detectedBrand] = (brandMap[detectedBrand] || 0) + (r.price || 0);
    });

    const realBrandData = Object.keys(brandMap).map(brand => ({
      name: brand,
      value: brandMap[brand]
    })).sort((a, b) => b.value - a.value);

    // Repair Type performance
    const typeMap: Record<string, { revenue: number, count: number }> = {};
    completedRepairs.forEach(r => {
      const type = r.repairType || 'General Diagnostics';
      if (!typeMap[type]) {
        typeMap[type] = { revenue: 0, count: 0 };
      }
      typeMap[type].revenue += r.price || 0;
      typeMap[type].count += 1;
    });

    const realTypeData = Object.keys(typeMap).map(type => ({
      name: type,
      revenue: typeMap[type].revenue,
      count: typeMap[type].count
    })).sort((a, b) => b.revenue - a.revenue);

    return {
      totalRevenue: totalRev,
      avgRepairValue: avgValue,
      wipPotential,
      assetValue,
      dailyTrend: realDailyTrend,
      monthlyTrend: realMonthlyTrend,
      brandData: realBrandData.length > 0 ? realBrandData : [{ name: 'None', value: 0 }],
      typeData: realTypeData.length > 0 ? realTypeData : [{ name: 'None', revenue: 0, count: 0 }]
    };
  }, [activeRepairs, activeInventory]);

  // Determine actual display values either based on real calculations or simulated showcase data
  const metrics = useMemo(() => {
    if (useSimulator || isDatabaseEmpty) {
      // When database is empty, default simulator data provides beautiful visuals for review
      const isSim = useSimulator || isDatabaseEmpty;
      
      const monTrend = simulatedData.monthlyTrend;
      const dTrend = simulatedData.dailyTrend;
      const bData = simulatedData.brandData;
      const tData = simulatedData.typeData;

      const totalRev = monTrend.reduce((sum, m) => sum + m.revenue, 0);
      const totalCount = monTrend.reduce((sum, m) => sum + m.repairsCount, 0);
      
      return {
        totalRevenue: totalRev,
        avgRepairValue: totalCount > 0 ? totalRev / totalCount : 0,
        wipPotential: 1850, // Static demo WIP expectation
        assetValue: 5420, // Static demo assets valuation
        dailyTrend: dTrend,
        monthlyTrend: monTrend,
        brandData: bData,
        typeData: tData
      };
    }
    return realMetrics;
  }, [useSimulator, isDatabaseEmpty, realMetrics, simulatedData]);

  // Asset allocation by part category
  const inventoryCategoryValuation = useMemo(() => {
    const defaultCategories: Record<PartCategory, number> = {
      [PartCategory.MAINBOARD]: 0,
      [PartCategory.POWER_SUPPLY]: 0,
      [PartCategory.T_CON_BOARD]: 0,
      [PartCategory.SCREEN_PANEL]: 0,
      [PartCategory.SCREEN_COF]: 0,
      [PartCategory.LED_STRIP]: 0,
      [PartCategory.REMOTE]: 0,
      [PartCategory.STAND]: 0,
      [PartCategory.SPEAKER]: 0,
      [PartCategory.CABLE]: 0,
      [PartCategory.OTHER]: 0,
    };

    // If simulating, provide beautiful distribution
    if (useSimulator || isDatabaseEmpty) {
      return [
        { name: 'LED Strip', value: 1850 },
        { name: 'Mainboard', value: 1420 },
        { name: 'Power Supply', value: 980 },
        { name: 'Screen COF', value: 650 },
        { name: 'T-Con Board', value: 320 },
        { name: 'Other', value: 200 }
      ];
    }

    activeInventory.forEach(item => {
      if (defaultCategories[item.category] !== undefined) {
        defaultCategories[item.category] += (item.price * item.quantity);
      } else {
        defaultCategories[PartCategory.OTHER] += (item.price * item.quantity);
      }
    });

    return Object.keys(defaultCategories)
      .map(cat => ({
        name: cat,
        value: defaultCategories[cat as PartCategory]
      }))
      .filter(item => item.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [activeInventory, useSimulator, isDatabaseEmpty]);

  const COLORS = ['#10b981', '#6366f1', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#3b82f6'];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Upper Control Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-800/40 p-4 rounded-xl border border-slate-700/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
            <Banknote className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Financial Control Panel
              {(useSimulator || isDatabaseEmpty) && (
                <span className="text-xs bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                  <Sparkles className="w-3 h-3 animate-pulse" />
                  Showing Showcase Demo Data
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-400">Exclusive analytics ledger for Owner accounts only.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Toggle Simulated Data */}
          {!isDatabaseEmpty && (
            <button
              onClick={() => setUseSimulator(!useSimulator)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold tracking-wide transition-all ${
                useSimulator 
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' 
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {useSimulator ? 'Viewing Demo Data' : 'View Demo Mode'}
            </button>
          )}

          {/* Time range switcher */}
          <div className="flex items-center bg-slate-900 border border-slate-700 rounded-lg p-0.5">
            <button
              onClick={() => setTimeRange('30days')}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                timeRange === '30days' 
                  ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/20' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Daily (15 days)
            </button>
            <button
              onClick={() => setTimeRange('6months')}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                timeRange === '6months' 
                  ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/20' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Monthly (6 mo)
            </button>
          </div>
        </div>
      </div>

      {/* Empty Database Warn Banner */}
      {isDatabaseEmpty && !useSimulator && (
        <div className="flex items-center gap-3 bg-indigo-500/10 border border-indigo-400/20 p-4 rounded-xl text-indigo-200 text-sm">
          <AlertCircle className="w-5 h-5 text-indigo-400 shrink-0" />
          <div>
            <span className="font-semibold">Dashboard Simulation Enabled:</span> The local repair log is currently empty. We are automatically overlaying secure shop metrics to showcase trend graphs and allocation insights. Once you log local repair tasks, real-time totals will activate here.
          </div>
        </div>
      )}

      {/* Key Metric Indicators Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/50 hover:border-slate-600/70 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-slate-400">Total Cleared Revenue</span>
            <div className="p-1.5 bg-emerald-500/10 rounded-lg border border-emerald-500/20 text-emerald-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white font-mono">${metrics.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Includes Completed & Picked Up orders
          </p>
        </div>

        {/* Metric 2 */}
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/50 hover:border-slate-600/70 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-slate-400">Average Order Velocity</span>
            <div className="p-1.5 bg-indigo-500/10 rounded-lg border border-indigo-500/20 text-indigo-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white font-mono">${metrics.avgRepairValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
            Avg ticket fee collected per job
          </p>
        </div>

        {/* Metric 3 */}
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/50 hover:border-slate-600/70 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-slate-400">WIP Backlog Pipeline</span>
            <div className="p-1.5 bg-amber-500/10 rounded-lg border border-amber-500/20 text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white font-mono">${metrics.wipPotential.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
            Potential billing in Pending / In-progress
          </p>
        </div>

        {/* Metric 4 */}
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/50 hover:border-slate-600/70 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-slate-400">Inventory Asset Portfolio</span>
            <div className="p-1.5 bg-cyan-500/10 rounded-lg border border-cyan-500/20 text-cyan-400">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white font-mono">${metrics.assetValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>
            Uninstalled repair parts cost value
          </p>
        </div>
      </div>

      {/* Primary Trend Graphs (Grid Left/Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Revenue Trend Chart */}
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/60 lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-semibold text-white">
                  Revenue Generation & Ticket Volume Trend
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-400 bg-slate-950 px-2.5 py-1 rounded">
                Trendline View: {timeRange === '30days' ? 'Last 15 Daily Periods' : 'Last 6 Months'}
              </span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={timeRange === '30days' ? metrics.dailyTrend : metrics.monthlyTrend}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="revenueGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis 
                    dataKey="name" 
                    stroke="#64748b" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false}
                    dy={10}
                  />
                  <YAxis 
                    stroke="#64748b" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={(v) => `$${v}`}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
                    labelStyle={{ color: '#cbd5e1', fontWeight: 'bold', fontSize: 12 }}
                    itemStyle={{ color: '#10b981', fontSize: 13 }}
                    formatter={(value: any) => [`$${value}`, 'Revenue']}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#10b981" 
                    strokeWidth={2.5}
                    fillOpacity={1} 
                    fill="url(#revenueGlow)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="border-t border-slate-700/50 pt-4 mt-4 flex items-center justify-between text-xs text-slate-400">
            <span>Graph plots net billing realized from Completed / Picked up operations.</span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span> Revenue ($)
              </span>
            </div>
          </div>
        </div>

        {/* Portfolio Assets Valuation Split (By Category) */}
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/60 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <Layers className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-semibold text-white">
                Capital Bound in Parts Inventory
              </h3>
            </div>

            {inventoryCategoryValuation.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500 text-xs">
                <Package className="w-10 h-10 mb-2 opacity-30" />
                <p>No storage item valuations to plot.</p>
                <p className="mt-1 text-[10px]">Add inventory items with positive custom prices.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={inventoryCategoryValuation}
                      layout="vertical"
                      margin={{ top: 0, right: 10, left: 10, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} horizontal={false} />
                      <XAxis type="number" stroke="#64748b" fontSize={9} tickLine={false} axisLine={false} hide />
                      <YAxis 
                        dataKey="name" 
                        type="category" 
                        stroke="#94a3b8" 
                        fontSize={10} 
                        tickLine={false} 
                        axisLine={false}
                        width={85}
                      />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
                        itemStyle={{ color: '#818cf8', fontSize: 12 }}
                        formatter={(value: any) => [`$${value.toFixed(2)}`, 'Value']}
                      />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                        {inventoryCategoryValuation.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Legend list with custom values */}
                <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                  {inventoryCategoryValuation.map((cat, index) => {
                    const percentage = (cat.value / metrics.assetValue) * 100;
                    return (
                      <div key={cat.name} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                          <span className="truncate max-w-[120px]">{cat.name}</span>
                        </div>
                        <div className="font-mono text-slate-400">
                          ${cat.value.toFixed(2)} <span className="text-[10px] text-slate-500">({percentage.toFixed(0)}%)</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Advanced Consumer Demographics / Job Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Brand popularity / Revenue contribution */}
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/60">
          <div className="flex items-center gap-2 mb-4">
            <Tv className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-white">Brand Revenue Shares</h3>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="w-full sm:w-1/2 h-44 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
                    itemStyle={{ fontSize: 12 || '' }}
                    formatter={(value: any) => [`$${value.toFixed(2)}`, 'Revenue Share']}
                  />
                  <Pie
                    data={metrics.brandData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {metrics.brandData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="w-full sm:w-1/2 space-y-2.5">
              {metrics.brandData.map((brand, index) => {
                const totalShares = metrics.brandData.reduce((sum, b) => sum + b.value, 0) || 1;
                const percentage = (brand.value / totalShares) * 100;
                return (
                  <div key={brand.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-medium flex items-center gap-1.5">
                        <span className="w-2.5 h-1 rounded" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                        {brand.name}
                      </span>
                      <span className="font-mono text-slate-400">${brand.value.toFixed(2)} ({percentage.toFixed(1)}%)</span>
                    </div>
                    <div className="h-1 bg-slate-900 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-500" 
                        style={{ 
                          width: `${percentage}%`,
                          backgroundColor: COLORS[index % COLORS.length] 
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Diagnostic Complexity vs Total Charges */}
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/60">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-semibold text-white">Profitability by Repair Type</h3>
          </div>

          <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
            {metrics.typeData.map((type, index) => {
              if (type.name === 'None') return null;
              const contributionPercentage = metrics.totalRevenue > 0 ? (type.revenue / metrics.totalRevenue) * 100 : 0;
              return (
                <div key={type.name} className="flex items-center justify-between p-3 rounded-lg bg-slate-900/40 border border-slate-700/40 text-xs">
                  <div className="space-y-1 truncate max-w-[200px]">
                    <div className="font-semibold text-slate-200 truncate">{type.name}</div>
                    <div className="text-[10px] text-slate-500">{type.count} jobs completed</div>
                  </div>
                  <div className="text-right space-y-0.5 shrink-0">
                    <div className="font-mono font-bold text-white">${type.revenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                    <div className="text-[10px] text-emerald-400">{contributionPercentage.toFixed(1)}% of shop rev</div>
                  </div>
                </div>
              );
            })}
            
            {/* If empty */}
            {metrics.typeData.length === 0 || (metrics.typeData.length === 1 && metrics.typeData[0].name === 'None') ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500 text-xs">
                <TrendingUp className="w-8 h-8 mb-2 opacity-30" />
                <p>No logged completed repair types to map.</p>
              </div>
            ) : null}
          </div>
        </div>

      </div>

    </div>
  );
};
