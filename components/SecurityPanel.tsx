import React, { useEffect, useState } from 'react';
import { ShieldAlert, ShieldCheck, Lock, Globe, Terminal, RefreshCw, Activity, Ban, Power, Trash2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { 
  getSecurityLogs, 
  getTrafficStats, 
  getTotalActiveLocks, 
  getGlobalLockdown, 
  setGlobalLockdown,
  getBlockedIps,
  blockIp,
  unblockIp,
  getClientIp
} from '../services/securityService';
import { SecurityEvent } from '../types';

export const SecurityPanel: React.FC = () => {
  const [logs, setLogs] = useState<SecurityEvent[]>([]);
  const [trafficData, setTrafficData] = useState<any[]>([]);
  const [activeLocks, setActiveLocks] = useState(0);
  const [lastRefreshed, setLastRefreshed] = useState(new Date());
  
  // New State
  const [isLockdown, setIsLockdown] = useState(false);
  const [blockedIps, setBlockedIps] = useState<string[]>([]);
  const [manualIp, setManualIp] = useState('');
  const [clientIp, setClientIp] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const refreshData = async () => {
    const fetchedLogs = await getSecurityLogs();
    setLogs(fetchedLogs);
    setTrafficData(getTrafficStats());
    setActiveLocks(getTotalActiveLocks());
    setIsLockdown(getGlobalLockdown());
    setBlockedIps(getBlockedIps());
    setClientIp(getClientIp());
    setLastRefreshed(new Date());
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleLockdown = () => {
    const newState = !isLockdown;
    setGlobalLockdown(newState);
    setIsLockdown(newState);
  };

  const handleBlockIp = (ip: string) => {
    if (!ip) return;
    if (confirm(`Are you sure you want to block IP: ${ip}? They will be disconnected immediately.`)) {
      blockIp(ip);
      setManualIp('');
      refreshData();
    }
  };

  const handleUnblockIp = (ip: string) => {
    unblockIp(ip);
    refreshData();
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'SYSTEM_LOCKOUT': return 'text-rose-500 font-bold';
      case 'LOGIN_FAIL': return 'text-amber-500';
      case 'UNAUTHORIZED_ACCESS': return 'text-rose-600 font-bold';
      case 'LOGIN_SUCCESS': return 'text-emerald-500';
      case 'REPAIR_MUTATION': return 'text-indigo-400 font-semibold';
      case 'INVENTORY_MUTATION': return 'text-cyan-400 font-semibold';
      case 'DEBT_MUTATION': return 'text-purple-400 font-semibold';
      default: return 'text-slate-400';
    }
  };

  const filteredLogs = logs.filter(log => {
    const q = searchQuery.toLowerCase();
    return (
      log.type.toLowerCase().includes(q) ||
      log.details.toLowerCase().includes(q) ||
      log.ip.toLowerCase().includes(q) ||
      (log.technician && log.technician.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={`flex flex-col md:flex-row justify-between items-start md:items-center gap-4 p-6 rounded-xl shadow-lg border transition-all duration-500 ${isLockdown ? 'bg-rose-950 border-rose-600' : 'bg-slate-900 border-slate-700'}`}>
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-lg border relative ${isLockdown ? 'bg-rose-500/20 border-rose-500/50' : 'bg-indigo-500/20 border-indigo-500/30'}`}>
            <ShieldAlert className={`w-8 h-8 ${isLockdown ? 'text-rose-500' : 'text-indigo-400'}`} />
            {isLockdown && (
               <span className="absolute -top-1 -right-1 flex h-3 w-3">
                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                 <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
               </span>
            )}
          </div>
          <div className="text-white">
            <h1 className="text-2xl font-bold tracking-tight">
              {isLockdown ? 'Lockdown Active' : 'Security Settings'}
            </h1>
          </div>
        </div>
        
        <div className="flex gap-3">
          <button 
            onClick={handleToggleLockdown}
            className={`px-6 py-2 rounded-lg text-sm font-bold border flex items-center gap-2 transition-all shadow-lg ${
              isLockdown 
                ? 'bg-white text-rose-600 border-white hover:bg-slate-100' 
                : 'bg-rose-600 text-white border-rose-500 hover:bg-rose-700'
            }`}
          >
            <Power className="w-4 h-4" />
            {isLockdown ? 'Lift Lockdown' : 'Block Logins'}
          </button>
          
          <button 
            onClick={refreshData}
            className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-medium border border-slate-600 flex items-center gap-2 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Stats & Management */}
        <div className="space-y-6 lg:col-span-2">
           {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-md">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-400 text-[10px] font-mono uppercase">Encryption</p>
                  <h3 className="text-lg font-bold text-white mt-1">AES-256</h3>
                </div>
                <Lock className="w-4 h-4 text-emerald-500" />
              </div>
            </div>

            <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-md">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-400 text-[10px] font-mono uppercase">Firewall</p>
                  <h3 className="text-lg font-bold text-white mt-1">Active</h3>
                </div>
                <ShieldCheck className="w-4 h-4 text-indigo-500" />
              </div>
            </div>

            <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-md">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-400 text-[10px] font-mono uppercase">Banned IPs</p>
                  <h3 className="text-lg font-bold text-white mt-1">{blockedIps.length}</h3>
                </div>
                <Ban className="w-4 h-4 text-rose-500" />
              </div>
            </div>

            <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-md">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-400 text-[10px] font-mono uppercase">Traffic</p>
                  <h3 className="text-lg font-bold text-white mt-1">Stable</h3>
                </div>
                <Globe className="w-4 h-4 text-blue-500" />
              </div>
            </div>
          </div>

          {/* Traffic Chart */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-slate-500" />
                  Network Traffic Analysis
              </h3>
              <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trafficData}>
                      <defs>
                          <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={isLockdown ? "#f43f5e" : "#6366f1"} stopOpacity={0.1}/>
                          <stop offset="95%" stopColor={isLockdown ? "#f43f5e" : "#6366f1"} stopOpacity={0}/>
                          </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                      <Tooltip 
                          contentStyle={{borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                      />
                      <Area type="monotone" dataKey="requests" stroke={isLockdown ? "#f43f5e" : "#6366f1"} fillOpacity={1} fill="url(#colorRequests)" />
                      </AreaChart>
                  </ResponsiveContainer>
              </div>
          </div>

          {/* IP Management */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Ban className="w-5 h-5 text-slate-500" />
              IP Access Control
            </h3>
            
            <div className="flex gap-2 mb-6">
              <input 
                type="text" 
                value={manualIp}
                onChange={(e) => setManualIp(e.target.value)}
                placeholder="Enter IP Address..."
                className="flex-1 border border-slate-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-rose-500"
              />
              <button 
                onClick={() => handleBlockIp(manualIp)}
                className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Block IP
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Blacklisted IPs</p>
              {blockedIps.length > 0 ? (
                blockedIps.map(ip => (
                  <div key={ip} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-lg">
                    <span className="text-sm font-mono text-slate-600">{ip}</span>
                    <button 
                      onClick={() => handleUnblockIp(ip)}
                      className="text-slate-400 hover:text-emerald-600 transition-colors p-1"
                      title="Unblock IP"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-400 italic">No IPs currently blocked.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Audit Log */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[700px]">
            <div className="p-4 border-b border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                        Security Access Logs
                    </span>
                    {searchQuery && (
                        <span className="text-[10px] bg-indigo-50 text-indigo-600 font-bold px-2 py-0.5 rounded-full font-mono">
                            {filteredLogs.length} found
                        </span>
                    )}
                </div>
                <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search logs by tech, action, IP..."
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-1.5 focus:ring-1 focus:ring-indigo-500 font-sans"
                />
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3 font-mono text-xs">
                {filteredLogs.length > 0 ? filteredLogs.map(log => (
                    <div key={log.id} className="border-b border-slate-100 pb-2 mb-2 last:mb-0 last:pb-0 last:border-0 group">
                        <div className="flex flex-col gap-0.5 mb-1 opacity-80">
                            <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-slate-400">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                                <span 
                                  className="text-slate-500 hover:text-rose-600 cursor-pointer underline decoration-dotted font-semibold"
                                  onClick={() => setManualIp(log.ip)}
                                  title="Click to stage IP for blocking"
                                >
                                  {log.ip}
                                </span>
                            </div>
                            {log.technician && (
                              <div className="text-[10px] text-indigo-600 font-semibold bg-indigo-50/50 px-1.5 py-0.5 rounded w-max mt-0.5">
                                Tech: {log.technician}
                              </div>
                            )}
                        </div>
                        <div className="flex items-start gap-2">
                            <span className="text-slate-400">{'>'}</span>
                            <span className={getEventColor(log.type)}>{log.type}</span>
                        </div>
                        <div className="pl-4 text-slate-500 mt-1 break-words leading-relaxed">
                            {log.details}
                        </div>
                    </div>
                )) : (
                    <div className="text-slate-400 text-center pt-20">No events recorded</div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};