import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Wrench, 
  ChevronDown, 
  ChevronUp, 
  Coins, 
  Banknote,
  AlertTriangle,
  FileText,
  Filter,
  X,
  RotateCcw,
  User as UserIcon,
  Calendar,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  CreditCard,
  SlidersHorizontal,
  UserCheck,
  Briefcase,
  Layers,
  ScanBarcode,
  Tag,
  ShieldCheck,
  History,
  Package
} from 'lucide-react';
import { RepairRecord, UserRole, AllowedUser, InventoryItem } from '../types';
import { InvoiceModal } from './InvoiceModal';
import { getUsers } from '../services/userService';
import { BarcodeScannerModal } from './BarcodeScannerModal';
import { BarcodeTagModal } from './BarcodeTagModal';
import { PhoneActions } from './PhoneActions';

interface RepairsViewProps {
  repairs: RepairRecord[];
  inventoryItems?: InventoryItem[];
  onAdd: () => void;
  onEdit: (item: RepairRecord) => void;
  onDelete: (id: string) => void;
  userRole: UserRole;
  userEmail: string;
}

const HighlightText: React.FC<{ text: string; highlight: string }> = ({ text, highlight }) => {
  if (!highlight.trim() || !text) return <>{text}</>;
  const parts = text.split(new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
  return (
    <>
      {parts.map((part, i) => 
        part.toLowerCase() === highlight.toLowerCase() ? (
          <mark key={i} className="bg-amber-200 text-slate-900 rounded px-0.5 font-bold">{part}</mark>
        ) : (
          part
        )
      )}
    </>
  );
};

export const RepairsView: React.FC<RepairsViewProps> = ({ repairs, inventoryItems = [], onAdd, onEdit, onDelete, userRole, userEmail }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [technicianFilter, setTechnicianFilter] = useState<string>('ALL');
  const [paymentFilter, setPaymentFilter] = useState<string>('ALL');
  const [dateFilter, setDateFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'NEWEST' | 'OLDEST' | 'PRICE_HIGH' | 'MODEL_AZ'>('NEWEST');
  const [tableSortColumn, setTableSortColumn] = useState<'device' | 'fault' | 'received' | 'status' | 'price' | null>(null);
  const [tableSortDirection, setTableSortDirection] = useState<'asc' | 'desc'>('asc');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [isSearchScannerOpen, setIsSearchScannerOpen] = useState(false);

  const handleTableSortClick = (col: 'device' | 'fault' | 'received' | 'status' | 'price') => {
    if (tableSortColumn === col) {
      if (tableSortDirection === 'asc') {
        setTableSortDirection('desc');
      } else {
        setTableSortColumn(null);
        setTableSortDirection('asc');
      }
    } else {
      setTableSortColumn(col);
      setTableSortDirection('asc');
    }
  };

  const renderTableSortIcon = (col: 'device' | 'fault' | 'received' | 'status' | 'price') => {
    if (tableSortColumn !== col) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 opacity-60 group-hover:opacity-100 transition-opacity ml-1.5 inline-block" />;
    }
    return tableSortDirection === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-indigo-600 font-bold ml-1.5 inline-block" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-indigo-600 font-bold ml-1.5 inline-block" />
    );
  };

  const [expandedRepairId, setExpandedRepairId] = useState<string | null>(null);
  const [activeInvoice, setActiveInvoice] = useState<RepairRecord | null>(null);
  const [activeTagRecord, setActiveTagRecord] = useState<RepairRecord | null>(null);
  const [historyPhone, setHistoryPhone] = useState<string | null>(null);

  const canDelete = userRole === 'ADMIN' || userRole === 'OWNER' || userRole === 'MANAGER';

  const [registeredUsers, setRegisteredUsers] = useState<AllowedUser[]>([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const users = await getUsers();
        setRegisteredUsers(users);
      } catch (err) {
        console.error("Error loading users for workload dashboard:", err);
      }
    };
    fetchUsers();
  }, []);

  // Calculate technician workload for the summary dashboard
  const workloadDashboardData = useMemo(() => {
    const techMap = new Map<string, { email: string; name: string; role: string; activeCount: number; completedCount: number; totalCount: number }>();

    // 1. Initialize with registered users
    registeredUsers.forEach(u => {
      techMap.set(u.email.toLowerCase(), {
        email: u.email.toLowerCase(),
        name: u.name || u.email.split('@')[0],
        role: u.role,
        activeCount: 0,
        completedCount: 0,
        totalCount: 0
      });
    });

    // 2. Also incorporate any technician email found in repairs
    repairs.forEach(r => {
      if (r.assignedTechnician) {
        const emailLower = r.assignedTechnician.toLowerCase();
        if (!techMap.has(emailLower)) {
          techMap.set(emailLower, {
            email: emailLower,
            name: r.assignedTechnicianName || emailLower.split('@')[0],
            role: 'TECHNICIAN',
            activeCount: 0,
            completedCount: 0,
            totalCount: 0
          });
        }
      }
    });

    let unassignedActive = 0;
    let unassignedTotal = 0;

    // 3. Count repair jobs
    repairs.forEach(r => {
      const isActive = r.status === 'Pending' || r.status === 'In Progress' || r.status === 'Waiting for Parts' || r.status === 'Pending Acceptance';
      const isCompleted = r.status === 'Completed' || r.status === 'Picked Up';

      if (r.assignedTechnician) {
        const tech = techMap.get(r.assignedTechnician.toLowerCase());
        if (tech) {
          tech.totalCount += 1;
          if (isActive) tech.activeCount += 1;
          if (isCompleted) tech.completedCount += 1;
        }
      } else {
        unassignedTotal += 1;
        if (isActive) unassignedActive += 1;
      }
    });

    const list = Array.from(techMap.values());
    // Sort: Current logged-in user first, then by active jobs desc
    list.sort((a, b) => {
      if (a.email === userEmail.toLowerCase()) return -1;
      if (b.email === userEmail.toLowerCase()) return 1;
      return b.activeCount - a.activeCount;
    });

    return {
      technicians: list,
      unassignedActive,
      unassignedTotal
    };
  }, [registeredUsers, repairs, userEmail]);

  // Extract list of unique technicians present in repair history
  const uniqueTechnicians = useMemo(() => {
    const map = new Map<string, string>();
    repairs.forEach(r => {
      if (r.assignedTechnician) {
        map.set(r.assignedTechnician, r.assignedTechnicianName || r.assignedTechnician);
      }
    });
    return Array.from(map.entries()).map(([email, name]) => ({ email, name }));
  }, [repairs]);

  // Main search and multi-criteria filtering logic
  const filteredAndSortedRepairs = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const filtered = repairs.filter(r => {
      // 1. Comprehensive multi-field text search
      const matchesSearch = !term || 
        r.customerName.toLowerCase().includes(term) ||
        (r.customerPhone && r.customerPhone.toLowerCase().includes(term)) ||
        r.deviceModel.toLowerCase().includes(term) ||
        r.serialNumber.toLowerCase().includes(term) ||
        r.id.toLowerCase().includes(term) ||
        r.repairType.toLowerCase().includes(term) ||
        r.cause.toLowerCase().includes(term) ||
        (r.technicianNotes && r.technicianNotes.toLowerCase().includes(term)) ||
        (r.assignedTechnicianName && r.assignedTechnicianName.toLowerCase().includes(term)) ||
        (r.assignedTechnician && r.assignedTechnician.toLowerCase().includes(term));

      // 2. Status filter
      let matchesStatus = true;
      if (statusFilter === 'ON_BENCH') {
        matchesStatus = r.status === 'Pending' || r.status === 'In Progress' || r.status === 'Waiting for Parts';
      } else if (statusFilter === 'READY') {
        matchesStatus = r.status === 'Completed' || r.status === 'Picked Up';
      } else if (statusFilter !== 'ALL') {
        matchesStatus = r.status === statusFilter;
      }

      // 3. Technician filter
      let matchesTech = true;
      if (technicianFilter === 'MINE') {
        matchesTech = r.assignedTechnician === userEmail;
      } else if (technicianFilter !== 'ALL') {
        matchesTech = r.assignedTechnician === technicianFilter || r.assignedTechnicianName === technicianFilter;
      }

      // 4. Payment status filter
      let matchesPayment = true;
      if (paymentFilter === 'PAID') {
        matchesPayment = !!r.paymentMethod && r.paymentMethod !== 'Unpaid';
      } else if (paymentFilter === 'UNPAID') {
        matchesPayment = !r.paymentMethod || r.paymentMethod === 'Unpaid';
      }

      // 5. Date filter
      let matchesDate = true;
      if (dateFilter !== 'ALL' && r.dateReceived) {
        const recDate = new Date(r.dateReceived);
        if (dateFilter === 'TODAY') {
          matchesDate = r.dateReceived.startsWith(todayStr);
        } else if (dateFilter === 'WEEK') {
          matchesDate = recDate >= weekAgo;
        } else if (dateFilter === 'MONTH') {
          matchesDate = recDate >= monthAgo;
        }
      }

      return matchesSearch && matchesStatus && matchesTech && matchesPayment && matchesDate;
    });

    // Sort order
    return filtered.sort((a, b) => {
      if (tableSortColumn) {
        let res = 0;
        if (tableSortColumn === 'device') {
          res = a.deviceModel.localeCompare(b.deviceModel) || a.customerName.localeCompare(b.customerName);
        } else if (tableSortColumn === 'fault') {
          res = (a.cause || a.repairType || '').localeCompare(b.cause || b.repairType || '');
        } else if (tableSortColumn === 'received') {
          res = new Date(a.dateReceived).getTime() - new Date(b.dateReceived).getTime();
        } else if (tableSortColumn === 'status') {
          res = a.status.localeCompare(b.status);
        } else if (tableSortColumn === 'price') {
          res = a.price - b.price;
        }
        return tableSortDirection === 'asc' ? res : -res;
      }

      if (sortBy === 'NEWEST') {
        return new Date(b.dateReceived).getTime() - new Date(a.dateReceived).getTime();
      } else if (sortBy === 'OLDEST') {
        return new Date(a.dateReceived).getTime() - new Date(b.dateReceived).getTime();
      } else if (sortBy === 'PRICE_HIGH') {
        return b.price - a.price;
      } else if (sortBy === 'MODEL_AZ') {
        return a.deviceModel.localeCompare(b.deviceModel);
      }
      return 0;
    });
  }, [repairs, searchTerm, statusFilter, technicianFilter, paymentFilter, dateFilter, sortBy, tableSortColumn, tableSortDirection, userEmail]);

  // Workshop-focused status statistics calculations
  const stats = useMemo(() => {
    const total = repairs.length;
    if (total === 0) return { total: 0, pendingAcceptance: 0, inWork: 0, ready: 0, unrepairable: 0 };
    
    const pendingAcceptance = repairs.filter(r => r.status === 'Pending Acceptance').length;
    const inWork = repairs.filter(r => r.status === 'Pending' || r.status === 'In Progress' || r.status === 'Waiting for Parts').length;
    const ready = repairs.filter(r => r.status === 'Completed' || r.status === 'Picked Up').length;
    const unrepairable = repairs.filter(r => r.status === 'Unrepairable').length;

    return {
      total,
      pendingAcceptance,
      inWork,
      ready,
      unrepairable,
      pendingAcceptancePercent: total > 0 ? Math.round((pendingAcceptance / total) * 100) : 0,
      inWorkPercent: total > 0 ? Math.round((inWork / total) * 100) : 0,
      readyPercent: total > 0 ? Math.round((ready / total) * 100) : 0,
      unrepairablePercent: total > 0 ? Math.round((unrepairable / total) * 100) : 0,
    };
  }, [repairs]);

  // Count active filters
  const activeFilterCount = (searchTerm ? 1 : 0) + 
    (statusFilter !== 'ALL' ? 1 : 0) + 
    (technicianFilter !== 'ALL' ? 1 : 0) + 
    (paymentFilter !== 'ALL' ? 1 : 0) + 
    (dateFilter !== 'ALL' ? 1 : 0);

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('ALL');
    setTechnicianFilter('ALL');
    setPaymentFilter('ALL');
    setDateFilter('ALL');
    setSortBy('NEWEST');
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Pending Acceptance': return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'Completed': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Picked Up': return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'In Progress': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Waiting for Parts': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Unrepairable': return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Pending': return 'bg-sky-50 text-sky-700 border-sky-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedRepairId(prev => prev === id ? null : id);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full overflow-hidden">
      
      {/* Header & Main Search Toolbar */}
      <div className="p-5 border-b border-slate-100 bg-slate-50/50 space-y-4">
        
        {/* Top Title & Primary Actions Bar */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-600 shadow-sm">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                Repair Log & Bench Database
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Lookup past jobs, models, serials, and diagnostic notes
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
            <button
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all border flex items-center gap-2 shadow-sm ${
                showAdvancedFilters || activeFilterCount > 0
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4 text-indigo-500" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 bg-indigo-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <button 
              onClick={onAdd}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 whitespace-nowrap shadow-md shadow-indigo-200 transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Log New Repair
            </button>
          </div>
        </div>

        {/* Technician Workload Balance Summary Dashboard */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  Technician Workload Dashboard
                  <span className="text-[10px] text-indigo-600 font-mono bg-indigo-50 px-2 py-0.5 rounded-full lowercase font-normal">
                    bench balance
                  </span>
                </h3>
                <p className="text-[11px] text-slate-500">
                  Active repair distribution per technician for lead workload balancing (click card to filter)
                </p>
              </div>
            </div>

            {technicianFilter !== 'ALL' && (
              <button
                onClick={() => setTechnicianFilter('ALL')}
                className="text-[11px] text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 self-start sm:self-auto bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100 transition-colors"
              >
                <X className="w-3 h-3" />
                Clear Tech Filter
              </button>
            )}
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {workloadDashboardData.technicians.map((tech) => {
              const isSelected = technicianFilter.toLowerCase() === tech.email.toLowerCase() || (technicianFilter === 'MINE' && tech.email === userEmail.toLowerCase());
              const isMe = tech.email === userEmail.toLowerCase();

              // Determine workload status
              let loadBadge = { label: 'Free', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
              if (tech.activeCount >= 7) {
                loadBadge = { label: 'Heavy Load', color: 'bg-rose-50 text-rose-700 border-rose-200 font-extrabold' };
              } else if (tech.activeCount >= 4) {
                loadBadge = { label: 'Busy', color: 'bg-amber-50 text-amber-700 border-amber-200 font-bold' };
              } else if (tech.activeCount >= 1) {
                loadBadge = { label: 'Optimal', color: 'bg-sky-50 text-sky-700 border-sky-200 font-semibold' };
              }

              return (
                <div
                  key={tech.email}
                  onClick={() => {
                    if (technicianFilter.toLowerCase() === tech.email.toLowerCase()) {
                      setTechnicianFilter('ALL');
                    } else {
                      setTechnicianFilter(tech.email);
                    }
                  }}
                  className={`p-3 rounded-xl border transition-all cursor-pointer relative group ${
                    isSelected
                      ? 'bg-indigo-50/80 border-indigo-500 ring-2 ring-indigo-500/30 shadow-md'
                      : 'bg-slate-50/60 border-slate-200 hover:bg-slate-100/80 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <div className={`w-6.5 h-6.5 rounded-full flex items-center justify-center text-[10px] font-bold text-white uppercase flex-shrink-0 shadow-sm ${
                        isMe ? 'bg-indigo-600' : 'bg-slate-700'
                      }`}>
                        {tech.name.substring(0, 2)}
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-slate-900 truncate block leading-tight">
                          {tech.name}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium block truncate">
                          {isMe ? 'You (' + tech.role + ')' : tech.role}
                        </span>
                      </div>
                    </div>

                    <span className={`px-1.5 py-0.5 rounded text-[9px] border uppercase ${loadBadge.color}`}>
                      {loadBadge.label}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between pt-1 border-t border-slate-200/60">
                    <div className="flex items-baseline gap-1">
                      <span className="text-xl font-black text-slate-900 font-mono">{tech.activeCount}</span>
                      <span className="text-[10px] text-slate-500 font-semibold">Active Jobs</span>
                    </div>

                    <span className="text-[10px] text-slate-400 font-medium">
                      {tech.completedCount} Fixed
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2 overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-300 ${
                        tech.activeCount >= 7 ? 'bg-rose-500' : tech.activeCount >= 4 ? 'bg-amber-500' : 'bg-indigo-600'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(8, (tech.activeCount / 8) * 100))}%` }}
                    />
                  </div>
                </div>
              );
            })}

            {/* Unassigned Active Bench Jobs Card */}
            {workloadDashboardData.unassignedActive > 0 && (
              <div
                onClick={() => {
                  setSearchTerm('');
                  setTechnicianFilter('ALL');
                  setStatusFilter('ON_BENCH');
                }}
                className="p-3 rounded-xl border border-amber-300 bg-amber-50/60 hover:bg-amber-100/80 transition-all cursor-pointer relative shadow-sm"
              >
                <div className="flex items-center justify-between gap-1 mb-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center text-[10px] font-bold">
                      !
                    </div>
                    <div>
                      <span className="text-xs font-bold text-amber-950 block leading-tight">Unassigned Jobs</span>
                      <span className="text-[10px] text-amber-700 font-medium">Awaiting Technician</span>
                    </div>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[9px] border bg-amber-200 text-amber-900 border-amber-300 font-bold uppercase animate-pulse">
                    Action Required
                  </span>
                </div>

                <div className="flex items-baseline justify-between pt-1 border-t border-amber-200/60">
                  <div className="flex items-baseline gap-1">
                    <span className="text-xl font-black text-amber-950 font-mono">{workloadDashboardData.unassignedActive}</span>
                    <span className="text-[10px] text-amber-800 font-semibold">Unassigned</span>
                  </div>
                  <span className="text-[10px] text-amber-800 font-semibold underline">Filter List</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Search Input & Quick Controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          
          {/* Main Search Bar with Camera Barcode Scan button */}
          <div className="md:col-span-8 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 pointer-events-none" />
              <input 
                type="text" 
                placeholder="Search by customer name, phone, device model, serial, technician, or fault..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-9 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 w-full bg-white shadow-inner font-medium text-slate-800 placeholder-slate-400"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-full hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              onClick={() => setIsSearchScannerOpen(true)}
              className="px-3.5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl transition-all shadow-md flex items-center gap-1.5 shrink-0"
              title="Scan physical barcode on TV casing to search"
            >
              <ScanBarcode className="w-4 h-4" />
              <span className="hidden sm:inline">Scan Tag</span>
            </button>
          </div>

          {/* Quick Sort Order Dropdown */}
          <div className="md:col-span-4 flex gap-2">
            <div className="relative flex-1">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full pl-9 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 appearance-none cursor-pointer"
              >
                <option value="NEWEST">Sort: Newest First</option>
                <option value="OLDEST">Sort: Oldest First</option>
                <option value="PRICE_HIGH">Sort: Highest Price</option>
                <option value="MODEL_AZ">Sort: Device Model (A-Z)</option>
              </select>
              <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5 pointer-events-none" />
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5 pointer-events-none" />
            </div>

            {activeFilterCount > 0 && (
              <button
                onClick={handleResetFilters}
                className="p-2.5 bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 rounded-xl transition-all flex items-center justify-center flex-shrink-0"
                title="Reset all search & filters"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>

        </div>

        {/* Quick Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-200/50">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">Presets:</span>
          
          <button
            onClick={() => {
              if (statusFilter === 'ALL' && technicianFilter === 'ALL') {
                setTechnicianFilter('MINE');
              } else {
                setTechnicianFilter('ALL');
              }
            }}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all border flex items-center gap-1.5 ${
              technicianFilter === 'MINE'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <UserIcon className="w-3 h-3" />
            My Jobs
          </button>

          <button
            onClick={() => setStatusFilter(statusFilter === 'Pending Acceptance' ? 'ALL' : 'Pending Acceptance')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all border flex items-center gap-1.5 ${
              statusFilter === 'Pending Acceptance'
                ? 'bg-orange-500 text-white border-orange-500 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <AlertTriangle className="w-3 h-3" />
            Awaiting Customer Approval ({stats.pendingAcceptance})
          </button>

          <button
            onClick={() => setStatusFilter(statusFilter === 'Waiting for Parts' ? 'ALL' : 'Waiting for Parts')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all border flex items-center gap-1.5 ${
              statusFilter === 'Waiting for Parts'
                ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Clock className="w-3 h-3" />
            Waiting for Parts
          </button>

          <button
            onClick={() => setStatusFilter(statusFilter === 'READY' ? 'ALL' : 'READY')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all border flex items-center gap-1.5 ${
              statusFilter === 'READY'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <CheckCircle2 className="w-3 h-3" />
            Completed / Ready ({stats.ready})
          </button>

          <button
            onClick={() => setPaymentFilter(paymentFilter === 'UNPAID' ? 'ALL' : 'UNPAID')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all border flex items-center gap-1.5 ${
              paymentFilter === 'UNPAID'
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <CreditCard className="w-3 h-3" />
            Unpaid Jobs
          </button>
        </div>

        {/* Collapsible Advanced Filters Bar */}
        {showAdvancedFilters && (
          <div className="p-4 bg-white border border-indigo-100 rounded-xl shadow-md space-y-3 animate-in fade-in duration-200">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h4 className="text-xs font-bold uppercase text-indigo-900 tracking-wider flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-indigo-600" />
                Refine Search & Troubleshooting Filters
              </h4>
              <button
                onClick={handleResetFilters}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                Reset Filters
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              
              {/* Status Filter */}
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Status Category</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="Pending Acceptance">Awaiting Quote Approval</option>
                  <option value="ON_BENCH">Active Bench Jobs (In Progress/Parts)</option>
                  <option value="Pending">Pending Diagnostic</option>
                  <option value="In Progress">In Progress Repair</option>
                  <option value="Waiting for Parts">Waiting for Parts</option>
                  <option value="READY">Completed / Ready for Pickup</option>
                  <option value="Picked Up">Picked Up by Customer</option>
                  <option value="Unrepairable">Unrepairable / Customer Declined</option>
                </select>
              </div>

              {/* Technician Filter */}
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Assigned Technician</label>
                <select
                  value={technicianFilter}
                  onChange={(e) => setTechnicianFilter(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="ALL">All Technicians</option>
                  <option value="MINE">Assigned to Me ({userEmail})</option>
                  {uniqueTechnicians.map(t => (
                    <option key={t.email} value={t.email}>
                      {t.name} ({t.email})
                    </option>
                  ))}
                </select>
              </div>

              {/* Payment Filter */}
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Payment Method</label>
                <select
                  value={paymentFilter}
                  onChange={(e) => setPaymentFilter(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="ALL">All Payment States</option>
                  <option value="PAID">Paid (Cash / Card / Transfer)</option>
                  <option value="UNPAID">Unpaid / Deferred Payment</option>
                </select>
              </div>

              {/* Date Filter */}
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Received Date Range</label>
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="ALL">All Time</option>
                  <option value="TODAY">Received Today</option>
                  <option value="WEEK">Last 7 Days</option>
                  <option value="MONTH">Last 30 Days</option>
                </select>
              </div>

            </div>
          </div>
        )}

        {/* Active Filters Summary Tag Bar */}
        {activeFilterCount > 0 && (
          <div className="flex items-center justify-between text-xs bg-indigo-50/70 p-2.5 rounded-lg border border-indigo-100">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-indigo-900 text-[11px] uppercase">Active Filters:</span>
              
              {searchTerm && (
                <span className="bg-white border border-indigo-200 text-indigo-800 px-2 py-0.5 rounded-md flex items-center gap-1 text-[11px] font-medium">
                  Search: "{searchTerm}"
                  <X className="w-3 h-3 cursor-pointer hover:text-indigo-950" onClick={() => setSearchTerm('')} />
                </span>
              )}

              {statusFilter !== 'ALL' && (
                <span className="bg-white border border-indigo-200 text-indigo-800 px-2 py-0.5 rounded-md flex items-center gap-1 text-[11px] font-medium">
                  Status: {statusFilter}
                  <X className="w-3 h-3 cursor-pointer hover:text-indigo-950" onClick={() => setStatusFilter('ALL')} />
                </span>
              )}

              {technicianFilter !== 'ALL' && (
                <span className="bg-white border border-indigo-200 text-indigo-800 px-2 py-0.5 rounded-md flex items-center gap-1 text-[11px] font-medium">
                  Tech: {technicianFilter === 'MINE' ? 'My Jobs' : technicianFilter}
                  <X className="w-3 h-3 cursor-pointer hover:text-indigo-950" onClick={() => setTechnicianFilter('ALL')} />
                </span>
              )}

              {paymentFilter !== 'ALL' && (
                <span className="bg-white border border-indigo-200 text-indigo-800 px-2 py-0.5 rounded-md flex items-center gap-1 text-[11px] font-medium">
                  Payment: {paymentFilter}
                  <X className="w-3 h-3 cursor-pointer hover:text-indigo-950" onClick={() => setPaymentFilter('ALL')} />
                </span>
              )}

              {dateFilter !== 'ALL' && (
                <span className="bg-white border border-indigo-200 text-indigo-800 px-2 py-0.5 rounded-md flex items-center gap-1 text-[11px] font-medium">
                  Range: {dateFilter}
                  <X className="w-3 h-3 cursor-pointer hover:text-indigo-950" onClick={() => setDateFilter('ALL')} />
                </span>
              )}
            </div>

            <span className="text-[11px] font-mono text-indigo-700 font-bold">
              Showing {filteredAndSortedRepairs.length} of {repairs.length}
            </span>
          </div>
        )}

      </div>

      {/* Workshop Backlog & Flow Tracker Bar */}
      <div className="px-6 py-3 bg-slate-50 border-b border-slate-200/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Bench Flow</span>
            <span className="text-[10px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded font-bold font-mono">{stats.total} Total Records</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            <span className="flex items-center gap-1.5 text-orange-600 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block"></span>
              Quote ({stats.pendingAcceptance})
            </span>
            <span className="flex items-center gap-1.5 text-blue-600 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block"></span>
              Bench ({stats.inWork})
            </span>
            <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
              Fixed / Paid ({stats.ready})
            </span>
            <span className="flex items-center gap-1.5 text-rose-600 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>
              Declined ({stats.unrepairable})
            </span>
          </div>
        </div>

        {stats.total > 0 && (
          <div className="w-full">
            <div className="h-2 bg-slate-200 rounded-full overflow-hidden flex shadow-inner border border-slate-300/30">
              {stats.pendingAcceptance > 0 && (
                <div 
                  className="h-full bg-orange-500 transition-all duration-500"
                  style={{ width: `${stats.pendingAcceptancePercent}%` }}
                  title={`Pending Acceptance: ${stats.pendingAcceptancePercent}%`}
                />
              )}
              {stats.inWork > 0 && (
                <div 
                  className="h-full bg-blue-500 transition-all duration-500"
                  style={{ width: `${stats.inWorkPercent}%` }}
                  title={`On Bench: ${stats.inWorkPercent}%`}
                />
              )}
              {stats.ready > 0 && (
                <div 
                  className="h-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${stats.readyPercent}%` }}
                  title={`Fixed / Ready: ${stats.readyPercent}%`}
                />
              )}
              {stats.unrepairable > 0 && (
                <div 
                  className="h-full bg-rose-500 transition-all duration-500"
                  style={{ width: `${stats.unrepairablePercent}%` }}
                  title={`Unrepairable/Declined: ${stats.unrepairablePercent}%`}
                />
              )}
            </div>
          </div>
        )}
      </div>

      {/* Table View - Desktop */}
      <div className="flex-1 overflow-auto hidden md:block">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 text-slate-700 font-semibold sticky top-0 z-10 shadow-sm border-b border-slate-200">
            <tr>
              <th className="px-4 py-3.5 w-10"></th>
              <th 
                onClick={() => handleTableSortClick('device')} 
                className="px-6 py-3.5 cursor-pointer hover:bg-slate-100 transition-colors group select-none"
                title="Sort by Device Model or Customer Name"
              >
                <div className="flex items-center">
                  <span>Device & Customer</span>
                  {renderTableSortIcon('device')}
                </div>
              </th>
              <th 
                onClick={() => handleTableSortClick('fault')} 
                className="px-6 py-3.5 cursor-pointer hover:bg-slate-100 transition-colors group select-none"
                title="Sort by Fault Cause or Repair Type"
              >
                <div className="flex items-center">
                  <span>Diagnosis & Fault Cause</span>
                  {renderTableSortIcon('fault')}
                </div>
              </th>
              <th 
                onClick={() => handleTableSortClick('received')} 
                className="px-6 py-3.5 cursor-pointer hover:bg-slate-100 transition-colors group select-none"
                title="Sort by Date Received"
              >
                <div className="flex items-center">
                  <span>Serial & Received</span>
                  {renderTableSortIcon('received')}
                </div>
              </th>
              <th 
                onClick={() => handleTableSortClick('status')} 
                className="px-6 py-3.5 cursor-pointer hover:bg-slate-100 transition-colors group select-none"
                title="Sort by Status"
              >
                <div className="flex items-center">
                  <span>Status</span>
                  {renderTableSortIcon('status')}
                </div>
              </th>
              <th 
                onClick={() => handleTableSortClick('price')} 
                className="px-6 py-3.5 cursor-pointer hover:bg-slate-100 transition-colors group select-none"
                title="Sort by Repair Price"
              >
                <div className="flex items-center">
                  <span>Price</span>
                  {renderTableSortIcon('price')}
                </div>
              </th>
              <th className="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredAndSortedRepairs.length > 0 ? filteredAndSortedRepairs.map((item) => {
              const isExpanded = expandedRepairId === item.id;
              const margin = item.price - (item.partCost || 0);
              const marginPercent = item.price > 0 ? Math.round((margin / item.price) * 100) : 0;
              
              return (
                <React.Fragment key={item.id}>
                  <tr 
                    className={`hover:bg-slate-50/80 transition-colors cursor-pointer ${isExpanded ? 'bg-indigo-50/20' : ''}`}
                    onClick={() => toggleExpand(item.id)}
                  >
                    <td className="px-4 py-4 text-center">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleExpand(item.id);
                        }}
                        className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700 transition-all"
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900">
                          <HighlightText text={item.deviceModel} highlight={searchTerm} />
                        </span>
                        <div className="flex flex-col text-xs text-slate-500 mt-0.5">
                          <span className="font-medium text-slate-700">
                            <HighlightText text={item.customerName} highlight={searchTerm} />
                          </span>
                          {item.customerPhone && (
                            <div className="mt-1">
                              <PhoneActions
                                phoneNumber={item.customerPhone}
                                customerName={item.customerName}
                                ticketOrContext={`TV Repair (${item.deviceModel})`}
                                variant="compact"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col max-w-xs">
                        <span className="text-slate-800 font-medium">
                          <HighlightText text={item.repairType} highlight={searchTerm} />
                        </span>
                        <span className="text-xs text-slate-500 truncate" title={item.cause}>
                          <HighlightText text={item.cause} highlight={searchTerm} />
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-slate-900 font-mono text-xs font-medium">
                          <HighlightText text={item.serialNumber} highlight={searchTerm} />
                        </span>
                        <span className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                          <Clock className="w-3 h-3" />
                          {new Date(item.dateReceived).toLocaleDateString()}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusColor(item.status)}`}>
                        {item.status === 'Completed' && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                        {item.status === 'Picked Up' && <CheckCircle2 className="w-3 h-3 text-slate-500" />}
                        {item.status === 'Unrepairable' && <XCircle className="w-3 h-3 text-rose-600" />}
                        {(item.status === 'In Progress' || item.status === 'Pending') && <Clock className="w-3 h-3 text-blue-500 animate-pulse" />}
                        {item.status === 'Pending Acceptance' && <AlertTriangle className="w-3 h-3 text-orange-500" />}
                        {item.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900">
                      {item.price.toLocaleString()} IQD
                    </td>
                    <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button 
                          onClick={() => onEdit(item)} 
                          className="p-1.5 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-lg transition-colors"
                          title="Edit log details"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        {canDelete && (
                          <button 
                            onClick={() => onDelete(item.id)} 
                            className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                            title="Remove log entry"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>

                  {/* Expanded detail section inside table */}
                  {isExpanded && (
                    <tr className="bg-slate-50/50">
                      <td colSpan={7} className="px-6 py-4 border-y border-slate-200">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-600 animate-in fade-in duration-200">
                          
                          {/* Left: Profitability analysis */}
                          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                            <h4 className="font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                              <Coins className="w-3.5 h-3.5 text-emerald-500" />
                              Repair Profit & Cost Analysis
                            </h4>
                            <div className="space-y-2">
                              <div className="flex justify-between items-center pb-1.5 border-b border-slate-100">
                                <span className="text-slate-500">Service Price Charged:</span>
                                <span className="font-bold font-mono text-slate-950">{item.price.toLocaleString()} IQD</span>
                              </div>
                              <div className="flex justify-between items-center pb-1.5 border-b border-slate-100">
                                <span className="text-slate-500">Replacement Part Cost:</span>
                                <span className="font-bold font-mono text-slate-700">{(item.partCost || 0).toLocaleString()} IQD</span>
                              </div>
                              <div className="flex justify-between items-center font-semibold pt-0.5">
                                <span className="text-slate-800">Shop Net Profit:</span>
                                <span className={`font-bold font-mono text-sm ${margin >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                  {margin.toLocaleString()} IQD
                                </span>
                              </div>
                            </div>

                            {item.price > 0 && (
                              <div className="pt-2 flex items-center justify-between text-[10px] border-t border-slate-100">
                                <span className="text-slate-400">Gross Profit Percentage:</span>
                                <span className={`font-bold px-2 py-0.5 rounded ${marginPercent >= 50 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                                  {marginPercent}% Margin
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Center: Billing channel and timing */}
                          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                            <h4 className="font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                              <Banknote className="w-3.5 h-3.5 text-indigo-500" />
                              Billing State & Receipt Info
                            </h4>
                            <div className="space-y-2">
                              <div className="flex justify-between items-center pb-1 border-b border-slate-100">
                                <span className="text-slate-500">Payment Status:</span>
                                <span className={`font-semibold px-2 py-0.5 rounded text-[11px] ${
                                  item.paymentMethod === 'Unpaid' || !item.paymentMethod
                                    ? 'bg-rose-50 text-rose-700 border border-rose-100'
                                    : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                }`}>
                                  {item.paymentMethod || 'Unpaid'}
                                </span>
                              </div>
                              <div className="flex justify-between items-center text-slate-500 pt-1 border-b border-slate-100 pb-1.5">
                                <span>Assigned Tech:</span>
                                <span className="font-semibold text-slate-700">
                                  <HighlightText text={item.assignedTechnicianName || item.assignedTechnician || 'Workshop Staff'} highlight={searchTerm} />
                                </span>
                              </div>
                              <div className="flex justify-between items-center text-slate-500 pt-1">
                                <span>Checked-in Date:</span>
                                <span className="font-mono text-slate-700 font-medium">{new Date(item.dateReceived).toLocaleDateString()}</span>
                              </div>
                              {item.dateCompleted && (
                                <div className="flex justify-between items-center text-slate-500 pt-1">
                                  <span>Repaired Date:</span>
                                  <span className="font-mono text-slate-700 font-medium">{new Date(item.dateCompleted).toLocaleDateString()}</span>
                                </div>
                              )}
                            </div>
                            
                            <div className="grid grid-cols-2 gap-2 mt-2">
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveInvoice(item);
                                }}
                                className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 py-2 px-2.5 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                Invoice
                              </button>
                              
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveTagRecord(item);
                                }}
                                className="bg-slate-800 hover:bg-slate-900 text-white py-2 px-2.5 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                              >
                                <Tag className="w-3.5 h-3.5 text-amber-400" />
                                Casing Tag
                              </button>
                            </div>

                            {item.customerPhone && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setHistoryPhone(item.customerPhone);
                                }}
                                className="w-full mt-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 py-1.5 px-3 rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                              >
                                <History className="w-3.5 h-3.5 text-indigo-600" />
                                View All Repairs for {item.customerName}
                              </button>
                            )}
                          </div>

                          {/* Right: Technical Notes & Linked Part */}
                          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                            <h4 className="font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                              <FileText className="w-3.5 h-3.5 text-blue-500" />
                              Internal Diagnostic & Linked Inventory
                            </h4>

                            {/* Linked Inventory Part Status */}
                            {item.usedPartId ? (() => {
                              const linkedPart = inventoryItems.find(p => p.id === item.usedPartId);
                              const qtyUsed = item.usedPartQuantity || 1;
                              return (
                                <div className="bg-indigo-50/60 p-3 rounded-lg border border-indigo-100 text-xs space-y-1.5">
                                  <div className="flex items-center justify-between">
                                    <span className="font-bold text-indigo-950 flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                                      <Package className="w-3.5 h-3.5 text-indigo-600" />
                                      Linked Inventory Part
                                    </span>
                                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded font-mono">
                                      Stock Auto-Deducted (-{qtyUsed})
                                    </span>
                                  </div>
                                  <p className="font-bold text-slate-900 text-sm">{linkedPart ? linkedPart.name : 'Inventory Part Checked Out'}</p>
                                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-slate-600 text-[11px]">
                                    {linkedPart?.sku && <span>SKU: <strong className="font-mono text-slate-800">{linkedPart.sku}</strong></span>}
                                    {linkedPart?.location && <span>Bin/Shelf: <strong className="text-slate-800">{linkedPart.location}</strong></span>}
                                    {linkedPart !== undefined && <span>Current Stock: <strong className="text-slate-800">{linkedPart.quantity} units left</strong></span>}
                                  </div>
                                </div>
                              );
                            })() : (
                              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-[11px] text-slate-500 flex items-center gap-1.5">
                                <Package className="w-3.5 h-3.5 text-slate-400" />
                                <span>No stock parts linked to this job.</span>
                              </div>
                            )}

                            <div>
                              <div className="text-[10px] text-slate-400 uppercase font-semibold mb-1">Technician bench details:</div>
                              <p className="text-slate-700 bg-slate-50 p-2.5 rounded border border-slate-100 italic whitespace-pre-wrap leading-relaxed max-h-[75px] overflow-y-auto">
                                <HighlightText text={item.technicianNotes || "No internal diagnostic notes have been written to this log entry."} highlight={searchTerm} />
                              </p>
                            </div>
                          </div>

                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            }) : (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                  <Wrench className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                  <p className="font-medium text-slate-600">No repair records found matching your filters.</p>
                  <p className="text-xs text-slate-400 mt-1">Try adjusting your search terms or resetting the filter options.</p>
                  {activeFilterCount > 0 && (
                    <button
                      onClick={handleResetFilters}
                      className="mt-3 px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-bold transition-all border border-indigo-200"
                    >
                      Clear All Filters
                    </button>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile / Tablet Card View */}
      <div className="md:hidden divide-y divide-slate-100 overflow-y-auto flex-1 max-h-[60vh]">
        {filteredAndSortedRepairs.length > 0 ? (
          filteredAndSortedRepairs.map((item) => {
            const isExpanded = expandedRepairId === item.id;
            const margin = item.price - (item.partCost || 0);
            return (
              <div 
                key={item.id} 
                className={`p-4 space-y-3 transition-colors ${isExpanded ? 'bg-indigo-50/10' : ''}`}
                onClick={() => toggleExpand(item.id)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">
                      <HighlightText text={item.deviceModel} highlight={searchTerm} />
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      <HighlightText text={item.customerName} highlight={searchTerm} /> 
                    </p>
                    {item.customerPhone && (
                      <div className="mt-1" onClick={(e) => e.stopPropagation()}>
                        <PhoneActions
                          phoneNumber={item.customerPhone}
                          customerName={item.customerName}
                          ticketOrContext={`TV Repair (${item.deviceModel})`}
                          variant="compact"
                        />
                      </div>
                    )}
                  </div>
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusColor(item.status)}`}>
                    {item.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-lg text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Repair Job</span>
                    <span className="text-slate-700 font-semibold text-[11px]">
                      <HighlightText text={item.repairType} highlight={searchTerm} />
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">Total Price</span>
                    <span className="text-slate-900 font-bold text-[11px]">{item.price.toLocaleString()} IQD</span>
                  </div>
                  <div className="col-span-2 flex justify-between text-[10px] text-slate-500 border-t border-slate-100 pt-1 mt-1 font-mono">
                    <span>SN: <HighlightText text={item.serialNumber} highlight={searchTerm} /></span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(item.dateReceived).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {isExpanded && (
                  <div className="pt-2 border-t border-slate-100 space-y-3 animate-in fade-in duration-200" onClick={(e) => e.stopPropagation()}>
                    <div className="grid grid-cols-2 gap-3 text-[11px]">
                      <div className="bg-white p-2 rounded border border-slate-100">
                        <span className="text-slate-400 block text-[9px] uppercase font-bold">Cost</span>
                        <span className="text-slate-700 font-mono font-medium">{(item.partCost || 0).toLocaleString()} IQD</span>
                      </div>
                      <div className="bg-white p-2 rounded border border-slate-100">
                        <span className="text-slate-400 block text-[9px] uppercase font-bold">Net Profit</span>
                        <span className={`font-mono font-bold ${margin >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {margin.toLocaleString()} IQD
                        </span>
                      </div>
                      <div className="bg-white p-2 rounded border border-slate-100">
                        <span className="text-slate-400 block text-[9px] uppercase font-bold">Payment</span>
                        <span className="text-slate-700 font-medium">{item.paymentMethod || 'Unpaid'}</span>
                      </div>
                      <div className="bg-white p-2 rounded border border-slate-100">
                        <span className="text-slate-400 block text-[9px] uppercase font-bold">Technician</span>
                        <span className="text-slate-700 font-medium truncate block">
                          <HighlightText text={item.assignedTechnicianName || item.assignedTechnician || 'Unassigned'} highlight={searchTerm} />
                        </span>
                      </div>
                    </div>

                    <div className="bg-white p-2.5 rounded border border-slate-100 text-[11px]">
                      <span className="text-slate-400 block text-[9px] uppercase font-bold mb-0.5">Technician Notes</span>
                      <p className="text-slate-600 italic whitespace-pre-wrap leading-relaxed">
                        <HighlightText text={item.technicianNotes || "No notes logged."} highlight={searchTerm} />
                      </p>
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button 
                        onClick={() => setActiveInvoice(item)}
                        className="flex-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 py-2 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Invoice / Receipt
                      </button>
                      <button 
                        onClick={() => onEdit(item)} 
                        className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-lg transition-colors flex items-center justify-center"
                        title="Edit log details"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      {canDelete && (
                        <button 
                          onClick={() => onDelete(item.id)} 
                          className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-lg transition-colors flex items-center justify-center"
                          title="Remove log entry"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
                
                <div className="text-center">
                  <span className="text-[10px] text-indigo-500 font-semibold cursor-pointer select-none">
                    {isExpanded ? 'Tap to close details' : 'Tap to expand & view technical details'}
                  </span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="px-6 py-12 text-center text-slate-400">
            <Wrench className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <p className="font-medium text-slate-600">No repairs found matching the filters.</p>
            {activeFilterCount > 0 && (
              <button
                onClick={handleResetFilters}
                className="mt-3 px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-bold transition-all border border-indigo-200"
              >
                Clear All Filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Invoice Modal Overlay */}
      {activeInvoice && (
        <InvoiceModal 
          repair={activeInvoice} 
          onClose={() => setActiveInvoice(null)} 
        />
      )}

      {/* Barcode Tag Modal for TV Casing Sticker */}
      {activeTagRecord && (
        <BarcodeTagModal
          repair={activeTagRecord}
          onClose={() => setActiveTagRecord(null)}
        />
      )}

      {/* Customer Repair History Drawer Modal */}
      {historyPhone && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 text-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-800 animate-in fade-in zoom-in-95 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-600/20 text-indigo-400 rounded-xl border border-indigo-500/30">
                  <History className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">Customer Repair History</h3>
                  <p className="text-xs text-slate-400">All previous workshop tickets for phone: <span className="font-mono text-indigo-300 font-semibold">{historyPhone}</span></p>
                </div>
              </div>
              <button 
                onClick={() => setHistoryPhone(null)}
                className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-3 flex-1">
              {repairs.filter(r => r.customerPhone === historyPhone || (r.customerName && repairs.find(curr => curr.customerPhone === historyPhone)?.customerName === r.customerName)).map(hItem => (
                <div key={hItem.id} className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-bold text-white text-sm">{hItem.deviceModel}</span>
                      <p className="text-xs text-slate-400">{hItem.repairType} • {hItem.cause}</p>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-500/40">
                      {hItem.price.toLocaleString()} IQD
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-xs text-slate-400 pt-2 border-t border-slate-700/60">
                    <span className="font-mono">SN: {hItem.serialNumber || 'N/A'}</span>
                    <span className="text-indigo-300 font-semibold">Status: {hItem.status}</span>
                    <span>{new Date(hItem.dateReceived).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-slate-950 border-t border-slate-800 text-right">
              <button
                onClick={() => setHistoryPhone(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl"
              >
                Close History
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Camera Barcode Scanner Modal for Serial Search */}
      <BarcodeScannerModal
        isOpen={isSearchScannerOpen}
        onClose={() => setIsSearchScannerOpen(false)}
        onScan={(scannedCode) => {
          setSearchTerm(scannedCode);
        }}
        title="Scan TV Physical Serial Tag"
      />

    </div>
  );
};
