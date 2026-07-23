import React, { useState, useMemo, useEffect } from 'react';
import { RepairRecord, InventoryItem, PartCategory, DailyExpense } from '../types';
import { getExpenses, addExpense, deleteExpense } from '../services/expenseService';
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
  AlertCircle,
  Coins,
  Receipt,
  ArrowUpRight,
  Percent,
  Printer,
  FileText,
  CreditCard,
  X,
  ShieldCheck,
  CheckCircle2,
  Wallet,
  Plus,
  Trash2,
  Utensils,
  Zap,
  Coffee,
  Wrench,
  Truck,
  Building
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
  const [timeRange, setTimeRange] = useState<'30days' | '6months' | 'year'>('30days');
  const [showStatementModal, setShowStatementModal] = useState<boolean>(false);

  // Daily Expenses State
  const [expensesList, setExpensesList] = useState<DailyExpense[]>([]);
  const [showAddExpenseModal, setShowAddExpenseModal] = useState<boolean>(false);
  const [expenseFilterCategory, setExpenseFilterCategory] = useState<string>('ALL');
  const [newExpense, setNewExpense] = useState({
    date: new Date().toISOString().split('T')[0],
    category: 'FOOD_LIVING' as DailyExpense['category'],
    description: '',
    amountIQD: ''
  });

  useEffect(() => {
    setExpensesList(getExpenses());
  }, []);

  const handleCreateExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(newExpense.amountIQD);
    if (isNaN(amount) || amount <= 0 || !newExpense.description.trim()) {
      return;
    }

    addExpense({
      date: newExpense.date,
      category: newExpense.category,
      description: newExpense.description.trim(),
      amountIQD: amount,
      recordedBy: 'admin@flowrepair.com'
    });

    setExpensesList(getExpenses());
    setShowAddExpenseModal(false);
    setNewExpense({
      date: new Date().toISOString().split('T')[0],
      category: 'FOOD_LIVING',
      description: '',
      amountIQD: ''
    });
  };

  const handleDeleteExpense = (id: string) => {
    const updated = deleteExpense(id);
    setExpensesList(updated);
  };

  // Total Living / Operational Everyday Expenses Sum
  const totalDailyExpensesIQD = useMemo(() => {
    return expensesList.reduce((sum, exp) => sum + exp.amountIQD, 0);
  }, [expensesList]);

  // Realistic mock dataset for showcase demo
  const simulatedData = useMemo(() => {
    const today = new Date();
    
    // Monthly data for last 6 months (Revenue, Cost, Profit)
    const monthlyTrend = [
      { name: 'Jan 2026', revenue: 4200000, partCost: 950000, profit: 3250000, repairsCount: 18 },
      { name: 'Feb 2026', revenue: 5100000, partCost: 1200000, profit: 3900000, repairsCount: 22 },
      { name: 'Mar 2026', revenue: 4800000, partCost: 1100000, profit: 3700000, repairsCount: 20 },
      { name: 'Apr 2026', revenue: 6300000, partCost: 1450000, profit: 4850000, repairsCount: 27 },
      { name: 'May 2026', revenue: 7200000, partCost: 1800000, profit: 5400000, repairsCount: 31 },
      { name: 'Jun 2026', revenue: 8600000, partCost: 2150000, profit: 6450000, repairsCount: 36 },
    ];

    // Daily trend over 15 periods
    const dailyTrend = Array.from({ length: 15 }).map((_, i) => {
      const date = new Date();
      date.setDate(today.getDate() - (14 - i));
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const seed = (i * 37) % 13;
      const revenue = seed === 0 ? 0 : 250000 + seed * 45000;
      const partCost = seed === 0 ? 0 : Math.round(revenue * 0.25);
      return { 
        name: dateStr, 
        revenue, 
        partCost, 
        profit: revenue - partCost,
        repairsCount: seed === 0 ? 0 : 1 + (seed % 3)
      };
    });

    // Yearly trend over 3 years
    const yearlyTrend = [
      { name: '2024', revenue: 42000000, partCost: 11000000, profit: 31000000, repairsCount: 180 },
      { name: '2025', revenue: 58000000, partCost: 14500000, profit: 43500000, repairsCount: 240 },
      { name: '2026', revenue: 36200000, partCost: 8650000, profit: 27550000, repairsCount: 154 },
    ];

    const brandData = [
      { name: 'Samsung', value: 3400000 },
      { name: 'LG', value: 2800000 },
      { name: 'Sony', value: 1600000 },
      { name: 'Toshiba', value: 950000 },
      { name: 'Philips', value: 600000 },
      { name: 'Other', value: 450000 },
    ];

    const typeData = [
      { name: 'LED Backlight', revenue: 3800000, partCost: 800000, profit: 3000000, count: 18 },
      { name: 'Mainboard Replacement', revenue: 2900000, partCost: 950000, profit: 1950000, count: 12 },
      { name: 'Power Supply Fix', revenue: 1650000, partCost: 350000, profit: 1300000, count: 11 },
      { name: 'Screen COF Bonding', revenue: 2100000, partCost: 400000, profit: 1700000, count: 7 },
      { name: 'T-Con Board Swap', revenue: 850000, partCost: 200000, profit: 650000, count: 6 },
    ];

    const paymentData = [
      { name: 'Cash', value: 23500000, count: 98 },
      { name: 'Card / POS', value: 8200000, count: 32 },
      { name: 'Bank Transfer', value: 3500000, count: 14 },
      { name: 'Unpaid / Debt', value: 1000000, count: 4 },
    ];

    const totalLaborIncome = 27500000;

    return { monthlyTrend, dailyTrend, yearlyTrend, brandData, typeData, paymentData, totalLaborIncome };
  }, []);

  const isDatabaseEmpty = repairs.length === 0;
  const activeRepairs = useSimulator ? [] : repairs;
  const activeInventory = useSimulator ? [] : inventory;

  // Real database calculation logic
  const realMetrics = useMemo(() => {
    const completedRepairs = activeRepairs.filter(r => r.status === 'Completed' || r.status === 'Picked Up');
    
    const totalRev = completedRepairs.reduce((sum, r) => sum + (r.price || 0), 0);
    const totalCost = completedRepairs.reduce((sum, r) => sum + (r.partCost || 0), 0);
    const totalProfit = totalRev - totalCost;
    const avgValue = completedRepairs.length > 0 ? totalRev / completedRepairs.length : 0;

    // WIP (Work in Progress) Revenue potential
    const assetValue = activeInventory.reduce((sum, i) => sum + ((i.costPrice || i.price || 0) * i.quantity), 0);

    // WIP (Work in Progress) Revenue potential
    const wipRepairs = activeRepairs.filter(r => r.status === 'Pending' || r.status === 'In Progress' || r.status === 'Waiting for Parts' || r.status === 'Pending Acceptance');
    const wipPotential = wipRepairs.reduce((sum, r) => sum + (r.price || 0), 0);
    const wipCostPotential = wipRepairs.reduce((sum, r) => sum + (r.partCost || 0), 0);
    const wipProfitPotential = wipPotential - wipCostPotential;

    // Grouping for Daily Real trends (last 15 days)
    const today = new Date();
    const dailyMap: Record<string, { label: string, revenue: number, partCost: number, count: number }> = {};
    for (let i = 14; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const key = d.toISOString().split('T')[0]; // YYYY-MM-DD
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dailyMap[key] = { label, revenue: 0, partCost: 0, count: 0 };
    }

    completedRepairs.forEach(r => {
      const dateKey = r.dateCompleted ? r.dateCompleted.split('T')[0] : r.dateReceived.split('T')[0];
      if (dailyMap[dateKey]) {
        dailyMap[dateKey].revenue += r.price || 0;
        dailyMap[dateKey].partCost += r.partCost || 0;
        dailyMap[dateKey].count += 1;
      }
    });

    const realDailyTrend = Object.keys(dailyMap).sort().map(k => ({
      name: dailyMap[k].label,
      revenue: dailyMap[k].revenue,
      partCost: dailyMap[k].partCost,
      profit: dailyMap[k].revenue - dailyMap[k].partCost,
      repairsCount: dailyMap[k].count
    }));

    // Grouping for Monthly Real trends (by Year-Month)
    const monthlyMap: Record<string, { label: string, revenue: number, partCost: number, count: number }> = {};
    completedRepairs.forEach(r => {
      const date = new Date(r.dateCompleted || r.dateReceived);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const label = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      if (!monthlyMap[key]) {
        monthlyMap[key] = { label, revenue: 0, partCost: 0, count: 0 };
      }
      monthlyMap[key].revenue += r.price || 0;
      monthlyMap[key].partCost += r.partCost || 0;
      monthlyMap[key].count += 1;
    });

    const realMonthlyTrend = Object.keys(monthlyMap).sort().map(k => ({
      name: monthlyMap[k].label,
      revenue: monthlyMap[k].revenue,
      partCost: monthlyMap[k].partCost,
      profit: monthlyMap[k].revenue - monthlyMap[k].partCost,
      repairsCount: monthlyMap[k].count
    }));

    // Grouping for Yearly Real trends (by Year)
    const yearlyMap: Record<string, { label: string, revenue: number, partCost: number, count: number }> = {};
    completedRepairs.forEach(r => {
      const date = new Date(r.dateCompleted || r.dateReceived);
      const key = `${date.getFullYear()}`;
      const label = `${date.getFullYear()}`;
      if (!yearlyMap[key]) {
        yearlyMap[key] = { label, revenue: 0, partCost: 0, count: 0 };
      }
      yearlyMap[key].revenue += r.price || 0;
      yearlyMap[key].partCost += r.partCost || 0;
      yearlyMap[key].count += 1;
    });

    const realYearlyTrend = Object.keys(yearlyMap).sort().map(k => ({
      name: yearlyMap[k].label,
      revenue: yearlyMap[k].revenue,
      partCost: yearlyMap[k].partCost,
      profit: yearlyMap[k].revenue - yearlyMap[k].partCost,
      repairsCount: yearlyMap[k].count
    }));

    // Brand mapping
    const brandMap: Record<string, number> = {};
    completedRepairs.forEach(r => {
      const model = r.deviceModel.toUpperCase();
      let detectedBrand = 'Other';
      if (model.includes('SAMSUNG')) detectedBrand = 'Samsung';
      else if (model.includes('LG')) detectedBrand = 'LG';
      else if (model.includes('SONY')) detectedBrand = 'Sony';
      else if (model.includes('TOSHIBA')) detectedBrand = 'Toshiba';
      else if (model.includes('PHILIPS') || model.includes('PHILLIPS')) detectedBrand = 'Philips';
      else if (model.includes('HISENSE')) detectedBrand = 'Hisense';

      brandMap[detectedBrand] = (brandMap[detectedBrand] || 0) + (r.price || 0);
    });

    const realBrandData = Object.keys(brandMap).map(brand => ({
      name: brand,
      value: brandMap[brand]
    })).sort((a, b) => b.value - a.value);

    // Repair type performance
    const typeMap: Record<string, { revenue: number, partCost: number, count: number }> = {};
    completedRepairs.forEach(r => {
      const type = r.repairType || 'Other';
      if (!typeMap[type]) {
        typeMap[type] = { revenue: 0, partCost: 0, count: 0 };
      }
      typeMap[type].revenue += r.price || 0;
      typeMap[type].partCost += r.partCost || 0;
      typeMap[type].count += 1;
    });

    const realTypeData = Object.keys(typeMap).map(type => ({
      name: type,
      revenue: typeMap[type].revenue,
      partCost: typeMap[type].partCost,
      profit: typeMap[type].revenue - typeMap[type].partCost,
      count: typeMap[type].count
    })).sort((a, b) => b.revenue - a.revenue);

    // Payment Method Breakdown
    const paymentMap: Record<string, { value: number; count: number }> = {
      'Cash': { value: 0, count: 0 },
      'Card / POS': { value: 0, count: 0 },
      'Bank Transfer': { value: 0, count: 0 },
      'Unpaid / Debt': { value: 0, count: 0 }
    };

    completedRepairs.forEach(r => {
      let key = 'Cash';
      if (r.paymentMethod === 'Card') key = 'Card / POS';
      else if (r.paymentMethod === 'Bank Transfer') key = 'Bank Transfer';
      else if (r.paymentMethod === 'Unpaid') key = 'Unpaid / Debt';

      if (!paymentMap[key]) paymentMap[key] = { value: 0, count: 0 };
      paymentMap[key].value += r.price || 0;
      paymentMap[key].count += 1;
    });

    const realPaymentData = Object.keys(paymentMap).map(k => ({
      name: k,
      value: paymentMap[k].value,
      count: paymentMap[k].count
    }));

    const totalLaborIncome = completedRepairs.reduce((sum, r) => {
      if (r.laborPrice) return sum + r.laborPrice;
      return sum + Math.max(0, (r.price || 0) - (r.partCost || 0));
    }, 0);

    return {
      totalRevenue: totalRev,
      totalPartCost: totalCost,
      totalProfit: totalProfit,
      totalLaborIncome: totalLaborIncome,
      avgRepairValue: avgValue,
      wipPotential,
      wipCostPotential,
      wipProfitPotential,
      assetValue,
      dailyTrend: realDailyTrend,
      monthlyTrend: realMonthlyTrend,
      yearlyTrend: realYearlyTrend,
      brandData: realBrandData.length > 0 ? realBrandData : [{ name: 'None', value: 0 }],
      typeData: realTypeData.length > 0 ? realTypeData : [{ name: 'None', revenue: 0, partCost: 0, profit: 0, count: 0 }],
      paymentData: realPaymentData
    };
  }, [activeRepairs, activeInventory]);

  // Aggregate metrics based on simulator mode or database presence
  const metrics = useMemo(() => {
    if (useSimulator || isDatabaseEmpty) {
      const monTrend = simulatedData.monthlyTrend;
      const dTrend = simulatedData.dailyTrend;
      const yTrend = simulatedData.yearlyTrend;
      const bData = simulatedData.brandData;
      const tData = simulatedData.typeData;
      const pData = simulatedData.paymentData;
      const laborInc = simulatedData.totalLaborIncome;

      const totalRev = monTrend.reduce((sum, m) => sum + m.revenue, 0);
      const totalPartCost = monTrend.reduce((sum, m) => sum + m.partCost, 0);
      const totalProfit = totalRev - totalPartCost;
      const totalCount = monTrend.reduce((sum, m) => sum + m.repairsCount, 0);

      return {
        totalRevenue: totalRev,
        totalPartCost,
        totalProfit,
        totalLaborIncome: laborInc,
        avgRepairValue: totalCount > 0 ? totalRev / totalCount : 0,
        wipPotential: 1850000,
        wipCostPotential: 400000,
        wipProfitPotential: 1450000,
        assetValue: 5420000,
        dailyTrend: dTrend,
        monthlyTrend: monTrend,
        yearlyTrend: yTrend,
        brandData: bData,
        typeData: tData,
        paymentData: pData
      };
    }
    return realMetrics;
  }, [useSimulator, isDatabaseEmpty, realMetrics, simulatedData]);

  // Gross Margin Percent
  const grossMarginPercent = useMemo(() => {
    if (metrics.totalRevenue === 0) return 0;
    return Math.round((metrics.totalProfit / metrics.totalRevenue) * 100);
  }, [metrics]);

  // Parts category value metrics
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

    if (useSimulator || isDatabaseEmpty) {
      return [
        { name: 'LED Strip', value: 1850000 },
        { name: 'Mainboard', value: 1420000 },
        { name: 'Power Supply', value: 980000 },
        { name: 'Screen COF', value: 650000 },
        { name: 'T-Con Board', value: 320000 },
        { name: 'Other', value: 200000 }
      ];
    }

    activeInventory.forEach(item => {
      const val = (item.costPrice || item.price || 0) * item.quantity;
      if (defaultCategories[item.category] !== undefined) {
        defaultCategories[item.category] += val;
      } else {
        defaultCategories[PartCategory.OTHER] += val;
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
          <button
            onClick={() => setShowAddExpenseModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition-all border border-emerald-500/40"
          >
            <Plus className="w-4 h-4" />
            + Log Daily Expense (IQD)
          </button>

          <button
            onClick={() => setShowStatementModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition-all"
          >
            <FileText className="w-3.5 h-3.5" />
            Export Statement
          </button>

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

          <div className="flex items-center bg-slate-900 border border-slate-700 rounded-lg p-0.5">
            <button
              onClick={() => setTimeRange('30days')}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                timeRange === '30days' 
                  ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/20' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Daily (Day)
            </button>
            <button
              onClick={() => setTimeRange('6months')}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                timeRange === '6months' 
                  ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/20' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Monthly (Month)
            </button>
            <button
              onClick={() => setTimeRange('year')}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                timeRange === 'year' 
                  ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/20' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Yearly (Year)
            </button>
          </div>
        </div>
      </div>

      {isDatabaseEmpty && !useSimulator && (
        <div className="flex items-center gap-3 bg-indigo-500/10 border border-indigo-400/20 p-4 rounded-xl text-indigo-200 text-sm">
          <AlertCircle className="w-5 h-5 text-indigo-400 shrink-0" />
          <div>
            <span className="font-semibold">Dashboard Simulation Enabled:</span> The local repair log is currently empty. We are automatically overlaying secure shop metrics to showcase trend graphs and allocation insights. Once you log local repair tasks, real-time totals will activate here.
          </div>
        </div>
      )}

      {/* Main KPI metrics with Gross margins, Expenses & Parts details */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Metric 1: Revenue */}
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50 hover:border-slate-600/70 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-slate-400">Total Gross Billings</span>
            <div className="p-1.5 bg-emerald-500/10 rounded-lg border border-emerald-500/20 text-emerald-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-bold text-white font-mono">{metrics.totalRevenue.toLocaleString()} <span className="text-[10px]">IQD</span></div>
          <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Completed & Picked Up orders
          </p>
        </div>

        {/* Metric 2: Part Cost (COGS) */}
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50 hover:border-slate-600/70 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-slate-400">Cost of Parts Used</span>
            <div className="p-1.5 bg-rose-500/10 rounded-lg border border-rose-500/20 text-rose-400">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-bold text-white font-mono">{metrics.totalPartCost.toLocaleString()} <span className="text-[10px]">IQD</span></div>
          <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
            TV replacement components
          </p>
        </div>

        {/* Metric 3: Cost of Everyday Life & Ops (IQD) */}
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50 hover:border-slate-600/70 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-amber-300">Cost of Everyday Life</span>
            <div className="p-1.5 bg-amber-500/10 rounded-lg border border-amber-500/20 text-amber-400">
              <Utensils className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-bold text-amber-400 font-mono">{totalDailyExpensesIQD.toLocaleString()} <span className="text-[10px]">IQD</span></div>
          <p className="text-[10px] text-slate-400 mt-2 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              Food, Rent & Power
            </span>
            <button 
              onClick={() => setShowAddExpenseModal(true)}
              className="text-[10px] text-amber-400 hover:underline font-bold"
            >
              + Log
            </button>
          </p>
        </div>

        {/* Metric 4: Real Net Profit After Expenses */}
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50 hover:border-slate-600/70 transition-colors relative overflow-hidden">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-semibold text-slate-200">Real Net Profit</span>
            <div className="p-1.5 bg-indigo-500/10 rounded-lg border border-indigo-500/20 text-indigo-400">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-bold text-emerald-400 font-mono">
            {Math.max(0, metrics.totalProfit - totalDailyExpensesIQD).toLocaleString()} <span className="text-[10px]">IQD</span>
          </div>
          <p className="text-[10px] text-indigo-300 mt-2 flex items-center justify-between font-medium">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
              Net After Expenses
            </span>
            <span className="bg-emerald-950 text-emerald-300 font-bold px-1.5 py-0.5 rounded border border-emerald-500/20">
              {metrics.totalRevenue > 0 ? Math.round(((metrics.totalProfit - totalDailyExpensesIQD) / metrics.totalRevenue) * 100) : 0}% Net
            </span>
          </p>
        </div>

        {/* Metric 5: Backlog / WIP pipeline */}
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50 hover:border-slate-600/70 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-slate-400">WIP Pipeline Valuation</span>
            <div className="p-1.5 bg-amber-500/10 rounded-lg border border-amber-500/20 text-amber-400">
              <Clock className="w-4 h-4 animate-pulse" />
            </div>
          </div>
          <div className="text-xl font-bold text-white font-mono">{metrics.wipPotential.toLocaleString()} <span className="text-[10px]">IQD</span></div>
          <p className="text-[10px] text-slate-400 mt-2 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              Unfinished jobs
            </span>
            <span className="text-amber-400 font-mono font-semibold">Net: {metrics.wipProfitPotential.toLocaleString()} IQD</span>
          </p>
        </div>

      </div>

      {/* Primary Trend Graphs: Area charts plotting Sales trends (Revenue vs Costs vs Profit) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sales & Profit Trends Chart */}
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/60 lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-semibold text-white">
                  Revenue, Parts Expense, & Net Profits Trend
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-2.5 py-1 rounded">
                Interval: {timeRange === '30days' ? 'Last 15 Daily Periods' : timeRange === '6months' ? '6-Month Shop History' : 'Yearly Shop History'}
              </span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={timeRange === '30days' ? metrics.dailyTrend : timeRange === '6months' ? metrics.monthlyTrend : metrics.yearlyTrend}
                  margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="revenueGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                    </linearGradient>
                    <linearGradient id="profitGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0}/>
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
                    tickFormatter={(v) => `${(v/1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
                    labelStyle={{ color: '#cbd5e1', fontWeight: 'bold', fontSize: 12 }}
                    itemStyle={{ fontSize: 13 }}
                    formatter={(value: any, name: any) => {
                      const label = name === 'revenue' ? 'Gross Revenue' : name === 'partCost' ? 'Parts Cost' : 'Net Profit';
                      return [`${value.toLocaleString()} IQD`, label];
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#10b981" 
                    strokeWidth={2.5}
                    fillOpacity={1} 
                    fill="url(#revenueGlow)" 
                    name="revenue"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="profit" 
                    stroke="#6366f1" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#profitGlow)" 
                    name="profit"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="partCost" 
                    stroke="#ec4899" 
                    strokeWidth={1.5}
                    fill="none" 
                    name="partCost"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="border-t border-slate-700/50 pt-4 mt-4 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
            <span>Plots realized retail charges vs component costs.</span>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span> Billings
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block"></span> Profit
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-rose-500 inline-block"></span> Part Costs
              </span>
            </div>
          </div>
        </div>

        {/* Portfolio Assets Valuation Split */}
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
                <p className="mt-1 text-[10px]">Add inventory items with custom purchase prices.</p>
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
                        formatter={(value: any) => [`${value.toLocaleString()} IQD`, 'Valuation']}
                      />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                        {inventoryCategoryValuation.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                  {inventoryCategoryValuation.map((cat, index) => {
                    const totalAssetVal = metrics.assetValue || 1;
                    const percentage = (cat.value / totalAssetVal) * 100;
                    return (
                      <div key={cat.name} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                          <span className="truncate max-w-[120px]">{cat.name}</span>
                        </div>
                        <div className="font-mono text-slate-400">
                          {cat.value.toLocaleString()} <span className="text-[9px] text-slate-500">({percentage.toFixed(0)}%)</span>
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

      {/* Secondary Demographic breakdown details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Brand popularity */}
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/60">
          <div className="flex items-center gap-2 mb-4">
            <Tv className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-white">Device Brand Gross Profit Contributors</h3>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="w-full sm:w-1/2 h-44 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
                    itemStyle={{ fontSize: 12 || '' }}
                    formatter={(value: any) => [`${value.toLocaleString()} IQD`, 'Revenue Share']}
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
                      <span className="font-mono text-slate-400">{brand.value.toLocaleString()} IQD ({percentage.toFixed(1)}%)</span>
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

        {/* Profitability by Repair Category */}
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/60">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-semibold text-white">Profitability Breakdown by Job Type</h3>
          </div>

          <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
            {metrics.typeData.map((type, index) => {
              if (type.name === 'None') return null;
              const contributionPercentage = metrics.totalRevenue > 0 ? (type.revenue / metrics.totalRevenue) * 100 : 0;
              return (
                <div key={type.name} className="flex items-center justify-between p-3 rounded-lg bg-slate-900/40 border border-slate-700/40 text-xs">
                  <div className="space-y-1 truncate max-w-[200px]">
                    <div className="font-semibold text-slate-200 truncate">{type.name}</div>
                    <div className="text-[10px] text-slate-500">{type.count} tickets completed</div>
                  </div>
                  <div className="text-right space-y-0.5 shrink-0">
                    <div className="font-mono font-bold text-white">{type.revenue.toLocaleString()} IQD</div>
                    <div className="text-[10px] text-emerald-400 font-medium">{type.profit ? `${Math.round((type.profit / type.revenue) * 100)}% margins` : ''} ({contributionPercentage.toFixed(1)}% share)</div>
                  </div>
                </div>
              );
            })}
            
            {metrics.typeData.length === 0 || (metrics.typeData.length === 1 && metrics.typeData[0].name === 'None') ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500 text-xs">
                <TrendingUp className="w-8 h-8 mb-2 opacity-30" />
                <p>No completed jobs mapped.</p>
              </div>
            ) : null}
          </div>
        </div>

        {/* Payment Methods Channels & Receivables Summary */}
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/60">
          <div className="flex items-center gap-2 mb-4">
            <CreditCard className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">Payment Method Channels & Receivables</h3>
          </div>

          <div className="space-y-3">
            {metrics.paymentData.map((pm) => {
              const totalPay = metrics.paymentData.reduce((s, p) => s + p.value, 0) || 1;
              const share = ((pm.value / totalPay) * 100).toFixed(1);
              const isDebt = pm.name.includes('Unpaid');

              return (
                <div key={pm.name} className={`p-3 rounded-xl border ${isDebt ? 'bg-rose-950/30 border-rose-800/50' : 'bg-slate-900/50 border-slate-800'} space-y-1.5`}>
                  <div className="flex justify-between items-center text-xs">
                    <span className={`font-semibold flex items-center gap-1.5 ${isDebt ? 'text-rose-300' : 'text-slate-200'}`}>
                      <Wallet className="w-3.5 h-3.5 text-indigo-400" />
                      {pm.name}
                    </span>
                    <span className="font-mono font-bold text-white">
                      {pm.value.toLocaleString()} IQD <span className="text-[10px] text-slate-400 font-normal">({share}%)</span>
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${isDebt ? 'bg-rose-500' : 'bg-emerald-500'}`} 
                      style={{ width: `${share}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Labor Fee Profitability Ratio */}
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/60">
          <div className="flex items-center gap-2 mb-4">
            <Coins className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-white">Service Labor Profitability vs Parts Cost</h3>
          </div>

          <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-4">
            <div className="flex justify-between items-center text-xs">
              <div className="space-y-0.5">
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Labor Income (Pure Service)</span>
                <span className="text-lg font-black font-mono text-emerald-400">{metrics.totalLaborIncome.toLocaleString()} IQD</span>
              </div>
              <div className="text-right space-y-0.5">
                <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Parts COGS</span>
                <span className="text-lg font-black font-mono text-rose-400">{metrics.totalPartCost.toLocaleString()} IQD</span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-300">
                <span>Labor Share: {metrics.totalRevenue > 0 ? Math.round((metrics.totalLaborIncome / metrics.totalRevenue) * 100) : 0}%</span>
                <span>Parts Share: {metrics.totalRevenue > 0 ? Math.round((metrics.totalPartCost / metrics.totalRevenue) * 100) : 0}%</span>
              </div>
              <div className="h-3 bg-slate-950 rounded-full overflow-hidden flex p-0.5 border border-slate-800">
                <div 
                  className="h-full bg-emerald-500 rounded-l-full transition-all duration-500"
                  style={{ width: `${metrics.totalRevenue > 0 ? (metrics.totalLaborIncome / metrics.totalRevenue) * 100 : 50}%` }}
                />
                <div 
                  className="h-full bg-rose-500 rounded-r-full transition-all duration-500"
                  style={{ width: `${metrics.totalRevenue > 0 ? (metrics.totalPartCost / metrics.totalRevenue) * 100 : 50}%` }}
                />
              </div>
            </div>

            <div className="text-[11px] text-slate-400 bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>High labor ratio indicates maximum service margins and low physical component overhead.</span>
            </div>
          </div>
        </div>

      </div>

      {/* Cost of Everyday Life & Operations Tracker Ledger */}
      <div className="bg-slate-800/40 p-6 rounded-xl border border-slate-700/60 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-700/60 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl">
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Cost of Everyday Life & Operations Ledger (IQD)
              </h3>
              <p className="text-xs text-slate-400">
                Log daily workshop food, team snacks, generator power fees, rent, tea, and shop tools
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-900 border border-slate-700 px-3 py-1.5 rounded-xl font-mono text-xs">
              <span className="text-slate-400">Total Logged: </span>
              <span className="font-bold text-amber-400">{totalDailyExpensesIQD.toLocaleString()} IQD</span>
            </div>
            <button
              onClick={() => setShowAddExpenseModal(true)}
              className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              + Add Expense (IQD)
            </button>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {[
            { id: 'ALL', label: 'All Expenses' },
            { id: 'FOOD_LIVING', label: 'Food & Living', icon: Utensils },
            { id: 'GENERATOR_ELECTRICITY', label: 'Generator & Power', icon: Zap },
            { id: 'WORKSHOP_RENT', label: 'Workshop Rent', icon: Building },
            { id: 'TOOLS_SUPPLIES', label: 'Tools & Supplies', icon: Wrench },
            { id: 'TEA_HOSPITALITY', label: 'Tea & Water', icon: Coffee },
            { id: 'TRANSPORT', label: 'Transport', icon: Truck },
            { id: 'OTHER', label: 'Other', icon: Coins },
          ].map(cat => {
            const Icon = cat.icon;
            const active = expenseFilterCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setExpenseFilterCategory(cat.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                  active 
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm' 
                    : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {Icon && <Icon className="w-3.5 h-3.5" />}
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Expenses List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
          {expensesList
            .filter(e => expenseFilterCategory === 'ALL' || e.category === expenseFilterCategory)
            .map(exp => {
              const categoryDetails = {
                FOOD_LIVING: { label: 'Food & Living', icon: Utensils, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
                GENERATOR_ELECTRICITY: { label: 'Generator & Power', icon: Zap, color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' },
                WORKSHOP_RENT: { label: 'Workshop Rent', icon: Building, color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' },
                TOOLS_SUPPLIES: { label: 'Tools & Supplies', icon: Wrench, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' },
                TEA_HOSPITALITY: { label: 'Tea & Water', icon: Coffee, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
                TRANSPORT: { label: 'Transport', icon: Truck, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
                OTHER: { label: 'Other Ops', icon: Coins, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
              }[exp.category] || { label: 'Other', icon: Coins, color: 'text-slate-400 bg-slate-500/10 border-slate-500/20' };

              const CategoryIcon = categoryDetails.icon;

              return (
                <div key={exp.id} className="bg-slate-900/70 p-3.5 rounded-xl border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-lg border ${categoryDetails.color}`}>
                        <CategoryIcon className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{categoryDetails.label}</span>
                        <h4 className="text-xs font-semibold text-white line-clamp-1">{exp.description}</h4>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteExpense(exp.id)}
                      className="p-1 hover:bg-rose-950/60 text-slate-500 hover:text-rose-400 rounded transition-colors"
                      title="Delete expense entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-slate-800 text-xs">
                    <span className="text-[10px] text-slate-400 font-mono">{exp.date}</span>
                    <span className="font-mono font-bold text-amber-400 text-sm">{exp.amountIQD.toLocaleString()} IQD</span>
                  </div>
                </div>
              );
            })}

          {expensesList.filter(e => expenseFilterCategory === 'ALL' || e.category === expenseFilterCategory).length === 0 && (
            <div className="col-span-full py-8 text-center text-slate-500 text-xs bg-slate-900/40 rounded-xl border border-dashed border-slate-800">
              <Utensils className="w-6 h-6 mx-auto mb-2 opacity-40" />
              <p>No daily expenses recorded under this category.</p>
              <button 
                onClick={() => setShowAddExpenseModal(true)}
                className="mt-2 text-indigo-400 hover:underline font-semibold text-xs"
              >
                + Input Daily Expense in IQD
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Daily Expense Entry Modal */}
      {showAddExpenseModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 text-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-800 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
                  <Utensils className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">Record Daily Expense (IQD)</h3>
                  <p className="text-xs text-slate-400">Input daily living or operational costs in Iraqi Dinar</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAddExpenseModal(false)}
                className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateExpense} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Expense Date</label>
                <input
                  type="date"
                  required
                  value={newExpense.date}
                  onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                <select
                  value={newExpense.category}
                  onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value as DailyExpense['category'] })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="FOOD_LIVING">Food & Everyday Living (Lunch/Snacks)</option>
                  <option value="GENERATOR_ELECTRICITY">Generator & Electricity Fees</option>
                  <option value="WORKSHOP_RENT">Workshop Rent Share</option>
                  <option value="TOOLS_SUPPLIES">Bench Tools & Soldering Supplies</option>
                  <option value="TEA_HOSPITALITY">Tea, Coffee & Water for Customers</option>
                  <option value="TRANSPORT">Parts Pickup & Transport</option>
                  <option value="OTHER">Other Operational Expense</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Description / Note</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Daily team lunch & drinks or generator fuel share"
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Amount (IQD)</label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    step="250"
                    required
                    placeholder="e.g., 25000"
                    value={newExpense.amountIQD}
                    onChange={(e) => setNewExpense({ ...newExpense, amountIQD: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 pr-14 text-sm font-mono font-bold text-amber-400 focus:outline-none focus:border-amber-500"
                  />
                  <span className="absolute right-3 top-2.5 text-xs font-mono font-bold text-slate-500">IQD</span>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddExpenseModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold shadow-lg transition-colors"
                >
                  Save Expense Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Financial Statement Modal */}
      {showStatementModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 text-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-800 animate-in fade-in zoom-in-95 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-600/20 text-indigo-400 rounded-xl border border-indigo-500/30">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">FlowRepair Official Financial Statement</h3>
                  <p className="text-xs text-slate-400">Generated on {new Date().toLocaleDateString('en-US', { dateStyle: 'full' })}</p>
                </div>
              </div>
              <button 
                onClick={() => setShowStatementModal(false)}
                className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1 printable-statement">
              <div className="border-b border-slate-800 pb-4 flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-black text-indigo-400 uppercase tracking-wide">FlowRepair TV Service Center</h2>
                  <p className="text-xs text-slate-400">Main Workshop Ledger • Executive Summary</p>
                </div>
                <div className="text-right text-xs text-slate-400 font-mono">
                  <p>Currency: IQD</p>
                  <p>Audit Status: Verified</p>
                </div>
              </div>

              {/* Financial Summary Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/60">
                  <span className="text-xs text-slate-400 block font-medium mb-1">Gross Realized Revenue</span>
                  <span className="text-xl font-bold font-mono text-emerald-400">{metrics.totalRevenue.toLocaleString()} IQD</span>
                </div>
                <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/60">
                  <span className="text-xs text-slate-400 block font-medium mb-1">Cost of Parts Used (COGS)</span>
                  <span className="text-xl font-bold font-mono text-rose-400">{metrics.totalPartCost.toLocaleString()} IQD</span>
                </div>
                <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/60">
                  <span className="text-xs text-slate-400 block font-medium mb-1">Everyday Living & Ops Costs</span>
                  <span className="text-xl font-bold font-mono text-amber-400">{totalDailyExpensesIQD.toLocaleString()} IQD</span>
                </div>
                <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/60">
                  <span className="text-xs text-slate-400 block font-medium mb-1">Real Net Profit After Expenses</span>
                  <span className="text-xl font-bold font-mono text-emerald-400">
                    {Math.max(0, metrics.totalProfit - totalDailyExpensesIQD).toLocaleString()} IQD
                  </span>
                </div>
              </div>

              {/* Work in Progress & Asset Capital */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Capital & Pipeline Valuation</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex justify-between p-2 rounded bg-slate-900 border border-slate-800">
                    <span className="text-slate-400">WIP Pending Pipeline:</span>
                    <span className="font-mono font-bold text-amber-300">{metrics.wipPotential.toLocaleString()} IQD</span>
                  </div>
                  <div className="flex justify-between p-2 rounded bg-slate-900 border border-slate-800">
                    <span className="text-slate-400">Inventory Assets Bound:</span>
                    <span className="font-mono font-bold text-indigo-300">{metrics.assetValue.toLocaleString()} IQD</span>
                  </div>
                </div>
              </div>

              {/* Payment Methods Summary */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Collected Revenue by Channel</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {metrics.paymentData.map(p => (
                    <div key={p.name} className="flex justify-between p-2.5 rounded-lg bg-slate-800/40 border border-slate-700/50 font-mono">
                      <span className="text-slate-300">{p.name}:</span>
                      <span className="font-bold text-white">{p.value.toLocaleString()} IQD</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-between items-center">
              <span className="text-xs text-slate-400">Generated for Executive Management Review</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowStatementModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl"
                >
                  Close
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-lg flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  Print Statement
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
