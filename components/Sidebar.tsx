import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Package, Settings, LogOut, Wrench, Shield, ShieldAlert, Banknote, Hammer, X, Cloud, Sun, Moon } from 'lucide-react';
import { ViewState, User, UserRole } from '../types';

interface SidebarProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  user: User;
  onLogout: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView, user, onLogout, isOpen, onClose }) => {
  // Theme mode toggle state with local storage persistence
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('sm_theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      if (isDarkMode) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('sm_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('sm_theme', 'light');
      }
    } catch (e) {
      console.warn("Could not save theme preference:", e);
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  const menuItems = [
    { id: 'DASHBOARD', label: 'Dashboard', icon: LayoutDashboard, minRole: 'TECHNICIAN' },
    { id: 'INVENTORY', label: 'Inventory', icon: Package, minRole: 'TECHNICIAN' },
    { id: 'REPAIRS', label: 'Repairs Log', icon: Wrench, minRole: 'TECHNICIAN' },
    { id: 'DEBT_TRACKER', label: 'Debt Tracker', icon: Banknote, minRole: 'TECHNICIAN' },
    { id: 'WORKBENCH', label: 'Workshop Tools', icon: Hammer, minRole: 'TECHNICIAN' },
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

  const handleNavClick = (view: ViewState) => {
    onChangeView(view);
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-30 lg:hidden transition-opacity duration-300"
          onClick={onClose}
        />
      )}

      <div className={`w-64 bg-slate-900 text-white h-screen flex flex-col fixed lg:sticky left-0 top-0 z-40 shadow-xl border-r border-slate-800 transition-transform duration-300 transform ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Package className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-lg font-bold tracking-tight">FlowRepairTv</h1>
          </div>
          
          {/* Close button inside sidebar on mobile */}
          {onClose && (
            <button 
              onClick={onClose}
              className="p-1.5 hover:bg-slate-800 rounded-lg lg:hidden text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id as ViewState)}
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
              <p className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Administration</p>
              <button
                onClick={() => handleNavClick('SECURITY_PANEL')}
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
                onClick={() => handleNavClick('USER_MANAGEMENT')}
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

          {/* Finance & Backup - OWNER ONLY */}
          {user.role === 'OWNER' && (
            <div className="pt-4 mt-4 border-t border-slate-800">
              <p className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Owner Controls</p>
              <button
                onClick={() => handleNavClick('FINANCE')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all mb-2 ${
                  currentView === 'FINANCE'
                    ? 'bg-emerald-600/20 text-emerald-200 border border-emerald-600/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Banknote className="w-5 h-5" />
                <span className="font-medium">Financial Overview</span>
              </button>
              <button
                onClick={() => handleNavClick('BACKUP')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  currentView === 'BACKUP'
                    ? 'bg-blue-600/20 text-blue-200 border border-blue-600/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Cloud className="w-5 h-5" />
                <span className="font-medium">Cloud Backup</span>
              </button>
            </div>
          )}
        </nav>

      {/* User Security Profile */}
      <div className="p-4 border-t border-slate-800 bg-slate-900">
        {/* Workshop Night / Daylight Theme Toggle */}
        <div className="mb-3">
          <button
            type="button"
            onClick={toggleTheme}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-semibold transition-all ${
              isDarkMode 
                ? 'bg-indigo-950/40 border-indigo-500/40 text-indigo-300 hover:bg-indigo-900/40' 
                : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
            title="Toggle Light/Dark Workshop Mode"
          >
            <div className="flex items-center gap-2">
              {isDarkMode ? (
                <Moon className="w-4 h-4 text-indigo-400" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400" />
              )}
              <span>{isDarkMode ? 'Dark Workshop' : 'Light Workshop'}</span>
            </div>
            
            <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${
              isDarkMode ? 'bg-indigo-600' : 'bg-slate-600'
            }`}>
              <div className={`w-3 h-3 rounded-full bg-white shadow-sm transition-transform ${
                isDarkMode ? 'translate-x-4' : 'translate-x-0'
              }`} />
            </div>
          </button>
        </div>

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
  </>
  );
};