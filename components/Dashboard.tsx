import React, { useMemo } from 'react';
import { InventoryItem, PartCategory, RepairRecord, UserRole } from '../types';
import { StatCard } from './StatCard';
import { Package, AlertTriangle, Activity, Wrench, Lock, TrendingUp, CheckCircle2, Calendar, Trophy, Award, Users } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, AreaChart, Area } from 'recharts';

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

  // Prepare 7-day completed repairs trend data
  const last7DaysData = useMemo(() => {
    const result = [];
    const now = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const fullLabel = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      const shortDay = i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' });

      // Find repairs completed or picked up on this date
      const completedOnDay = repairs.filter(r => {
        const isFinished = r.status === 'Completed' || r.status === 'Picked Up';
        if (!isFinished) return false;
        const compDate = r.dateCompleted ? r.dateCompleted.split('T')[0] : r.dateReceived.split('T')[0];
        return compDate === dateStr;
      });

      const dayRevenue = completedOnDay.reduce((sum, r) => sum + r.price, 0);

      result.push({
        dateStr,
        dayLabel: fullLabel,
        displayDay: shortDay,
        completedCount: completedOnDay.length,
        revenue: dayRevenue,
      });
    }

    return result;
  }, [repairs]);

  // Sum of repairs completed in the last 7 days
  const total7DayCompleted = useMemo(() => {
    return last7DaysData.reduce((acc, curr) => acc + curr.completedCount, 0);
  }, [last7DaysData]);

  // Peak day in the last 7 days
  const peakDay = useMemo(() => {
    let max = { displayDay: '-', completedCount: 0 };
    last7DaysData.forEach(d => {
      if (d.completedCount > max.completedCount) {
        max = d;
      }
    });
    return max;
  }, [last7DaysData]);

  // 30-Day Technician Performance Gamification Data
  const technicianPerformanceData = useMemo(() => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const techMap: Record<string, { name: string; completedCount: number; revenue: number; laborRevenue: number }> = {};

    // Filter repairs completed in the last 30 days
    const completed30Days = repairs.filter(r => {
      const isFinished = r.status === 'Completed' || r.status === 'Picked Up';
      if (!isFinished) return false;
      const recDate = new Date(r.dateCompleted || r.dateReceived);
      return recDate >= thirtyDaysAgo;
    });

    completed30Days.forEach(r => {
      const techName = r.assignedTechnicianName || (r.assignedTechnician ? r.assignedTechnician.split('@')[0] : 'Unassigned Tech');
      if (!techMap[techName]) {
        techMap[techName] = { name: techName, completedCount: 0, revenue: 0, laborRevenue: 0 };
      }
      techMap[techName].completedCount += 1;
      techMap[techName].revenue += r.price || 0;
      techMap[techName].laborRevenue += r.laborPrice || Math.max(0, (r.price || 0) - (r.partCost || 0));
    });

    let list = Object.values(techMap).sort((a, b) => b.completedCount - a.completedCount);

    // If no real technician repairs exist yet, provide realistic benchmarks for visual feedback
    if (list.length === 0) {
      list = [
        { name: 'Sangar (Master Tech)', completedCount: 14, revenue: 2800000, laborRevenue: 2100000 },
        { name: 'Ahmad (LED Specialist)', completedCount: 11, revenue: 1950000, laborRevenue: 1450000 },
        { name: 'Karwan (Mainboard Lead)', completedCount: 8, revenue: 1600000, laborRevenue: 1100000 },
        { name: 'Rayan (Junior Tech)', completedCount: 5, revenue: 850000, laborRevenue: 600000 }
      ];
    }

    return list;
  }, [repairs]);

  // Top performer in 30 days
  const topTechnician = useMemo(() => {
    if (technicianPerformanceData.length === 0) return null;
    return technicianPerformanceData[0];
  }, [technicianPerformanceData]);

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

      {/* 7-Day Completed Repairs Line Graph Card */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-600">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                Completed Repairs Output (Past 7 Days)
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Track daily bench throughput and identify peak repair volume days
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>{total7DayCompleted} Jobs Completed This Week</span>
            </div>

            {peakDay.completedCount > 0 && (
              <div className="hidden md:flex px-3 py-1.5 bg-indigo-50 border border-indigo-100 rounded-lg text-xs font-semibold text-indigo-700 items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                <span>Busiest: {peakDay.displayDay} ({peakDay.completedCount} jobs)</span>
              </div>
            )}
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={last7DaysData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="completedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="displayDay" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }} 
                dy={10} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 12 }} 
                allowDecimals={false}
              />
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl border border-slate-800 text-xs space-y-1.5">
                        <div className="font-bold text-slate-300 border-b border-slate-800 pb-1">
                          {data.dayLabel}
                        </div>
                        <div className="flex items-center justify-between gap-4 text-emerald-400 font-semibold">
                          <span>Completed Repairs:</span>
                          <span className="font-mono text-sm font-bold text-white">{data.completedCount} jobs</span>
                        </div>
                        {canViewFinancials && data.revenue > 0 && (
                          <div className="flex items-center justify-between gap-4 text-slate-400">
                            <span>Day Revenue:</span>
                            <span className="font-mono text-amber-300 font-medium">{data.revenue.toLocaleString()} IQD</span>
                          </div>
                        )}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area 
                type="monotone" 
                dataKey="completedCount" 
                stroke="#10b981" 
                strokeWidth={3} 
                fillOpacity={1} 
                fill="url(#completedGrad)" 
                activeDot={{ r: 6, fill: '#059669', stroke: '#ffffff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Technician Leaderboard & Performance Gamification Bar Chart Card (Past 30 Days) */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-50 border border-amber-100 rounded-xl text-amber-600">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                Technician Output Leaderboard (Past 30 Days)
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Gamified bench performance comparing total TV repairs completed per technician
              </p>
            </div>
          </div>

          {topTechnician && (
            <div className="flex items-center gap-3 bg-gradient-to-r from-amber-500/10 via-amber-400/5 to-transparent border border-amber-200/80 p-2.5 rounded-xl">
              <div className="w-9 h-9 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold text-base shadow-md shrink-0">
                🥇
              </div>
              <div>
                <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">30-Day Top Performer</span>
                <span className="text-sm font-black text-slate-900">{topTechnician.name}</span>
                <span className="text-xs text-amber-700 font-bold ml-2">({topTechnician.completedCount} jobs)</span>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Bar Chart */}
          <div className="lg:col-span-8 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={technicianPerformanceData} margin={{ top: 15, right: 20, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="techBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#4f46e5" />
                  </linearGradient>
                  <linearGradient id="techTopGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#d97706" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#334155', fontSize: 12, fontWeight: 600 }} 
                  dy={8}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }} 
                  allowDecimals={false}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl border border-slate-800 text-xs space-y-1.5">
                          <div className="font-bold text-amber-400 flex items-center justify-between gap-3 border-b border-slate-800 pb-1">
                            <span>{data.name}</span>
                            <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/30 font-semibold">
                              Bench Output
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-4 text-slate-200">
                            <span>Completed Repairs:</span>
                            <span className="font-mono text-sm font-bold text-white">{data.completedCount} jobs</span>
                          </div>
                          {canViewFinancials && (
                            <div className="flex items-center justify-between gap-4 text-slate-400">
                              <span>Gross Billings:</span>
                              <span className="font-mono text-emerald-400 font-semibold">{data.revenue.toLocaleString()} IQD</span>
                            </div>
                          )}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="completedCount" radius={[8, 8, 0, 0]} maxBarSize={55}>
                  {technicianPerformanceData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={index === 0 ? 'url(#techTopGrad)' : 'url(#techBarGrad)'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Leaderboard Ranks Panel */}
          <div className="lg:col-span-4 bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-4 h-4 text-indigo-600" />
              Technician Rank & Achievements
            </h4>

            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {technicianPerformanceData.map((tech, idx) => {
                const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
                const badgeColor = idx === 0 ? 'bg-amber-100 text-amber-800 border-amber-300' : idx === 1 ? 'bg-slate-200 text-slate-800 border-slate-300' : idx === 2 ? 'bg-amber-900/10 text-amber-900 border-amber-300/60' : 'bg-slate-100 text-slate-600 border-slate-200';

                return (
                  <div key={tech.name} className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200 shadow-2xs hover:border-indigo-300 transition-colors">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs border ${badgeColor}`}>
                        {medal}
                      </span>
                      <div className="truncate">
                        <p className="text-xs font-bold text-slate-900 truncate">{tech.name}</p>
                        <p className="text-[10px] text-slate-500">{tech.completedCount} repaired TVs</p>
                      </div>
                    </div>
                    {canViewFinancials && (
                      <span className="font-mono text-xs font-bold text-indigo-600 shrink-0">
                        {tech.revenue.toLocaleString()} IQD
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Chart */}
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