import React from 'react';
import { LayoutDashboard, Package, Settings, LogOut, Wrench, Shield, ShieldAlert, Banknote } from 'lucide-react';
import { ViewState, User, UserRole } from '../types';

interface SidebarProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  user: User;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView, user, onLogout }) => {
  const menuItems = [
    { id: 'DASHBOARD', label: 'Dashboard', icon: LayoutDashboard, minRole: 'TECHNICIAN' },
    { id: 'INVENTORY', label: 'Inventory', icon: Package, minRole: 'TECHNICIAN' },
    { id: 'REPAIRS', label: 'Repairs Log', icon: Wrench, minRole: 'TECHNICIAN' },
  ];

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case 'OWNER': return 'bg-amber-500/20 text-amber-500 border-amber-500/50';
      case 'ADMIN': return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      case 'MANAGER': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'TECHNICIAN': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      default: return 'bg-slate-500/20 text-slate-300';
    }
  };

  return (
    <div className="w-64 bg-slate-900 text-white h-screen flex flex-col fixed left-0 top-0 z-20 shadow-xl border-r border-slate-800">
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Package className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">FlowRepairTv (Web)</h1>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onChangeView(item.id as ViewState)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              currentView === item.id 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/20 translate-x-1' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}

        {/* Security Command - ADMIN ONLY */}
        {(user.role === 'ADMIN' || user.role === 'OWNER') && (
          <div className="pt-4 mt-4 border-t border-slate-800">
            <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Administration</p>
            <button
              onClick={() => onChangeView('SECURITY_PANEL')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all mb-2 ${
                currentView === 'SECURITY_PANEL'
                  ? 'bg-rose-600/20 text-rose-200 border border-rose-600/30'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <ShieldAlert className="w-5 h-5" />
              <span className="font-medium">Security Command</span>
            </button>
            <button
              onClick={() => onChangeView('USER_MANAGEMENT')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                currentView === 'USER_MANAGEMENT'
                  ? 'bg-purple-600/20 text-purple-200 border border-purple-600/30'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Settings className="w-5 h-5" />
              <span className="font-medium">Access Management</span>
            </button>
          </div>
        )}

        {/* Finance Command - OWNER ONLY */}
        {user.role === 'OWNER' && (
          <div className="pt-4 mt-4 border-t border-slate-800">
            <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Finance</p>
            <button
              onClick={() => onChangeView('FINANCE')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                currentView === 'FINANCE'
                  ? 'bg-emerald-600/20 text-emerald-200 border border-emerald-600/30'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Banknote className="w-5 h-5" />
              <span className="font-medium">Financial Overview</span>
            </button>
          </div>
        )}
      </nav>

      {/* User Security Profile */}
      <div className="p-4 border-t border-slate-800 bg-slate-900">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
            <Shield className="w-5 h-5 text-slate-400" />
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium text-white truncate">{user.name}</p>
            <div className={`text-[10px] font-bold px-1.5 py-0.5 rounded border inline-block mt-1 ${getRoleBadgeColor(user.role)}`}>
              {user.role}
            </div>
          </div>
        </div>

        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-rose-400 hover:bg-rose-900/20 hover:text-rose-300 transition-colors mt-1"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </div>
  );
};