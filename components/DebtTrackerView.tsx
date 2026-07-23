import React, { useState, useMemo } from 'react';
import { 
  Banknote, 
  Plus, 
  Search, 
  Calendar, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  Trash2, 
  Edit2, 
  User, 
  Phone, 
  ArrowRight, 
  Coins, 
  TrendingDown, 
  DollarSign,
  FileText,
  BadgeAlert,
  ChevronRight,
  Info
} from 'lucide-react';
import { Debt, DebtPayment, RepairRecord, UserRole } from '../types';
import { PhoneActions } from './PhoneActions';

interface DebtTrackerViewProps {
  debts: Debt[];
  repairs: RepairRecord[];
  onAddDebt: (debt: Omit<Debt, 'id' | 'createdAt' | 'status'>) => Promise<void>;
  onUpdateDebt: (debt: Debt) => Promise<void>;
  onDeleteDebt: (id: string) => Promise<void>;
  userRole: UserRole;
  userEmail: string;
}

export const DebtTrackerView: React.FC<DebtTrackerViewProps> = ({
  debts,
  repairs,
  onAddDebt,
  onUpdateDebt,
  onDeleteDebt,
  userRole,
  userEmail
}) => {
  // Search and filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'UNPAID' | 'PARTIALLY_PAID' | 'PAID'>('ALL');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState<Debt | null>(null);

  // Form states
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [totalAmount, setTotalAmount] = useState<number>(0);
  const [remainingAmount, setRemainingAmount] = useState<number>(0);
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [linkedRepairId, setLinkedRepairId] = useState('');

  // Payment log states
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentNote, setPaymentNote] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);

  // Sync / Prefill from repair
  const unpaidRepairs = useMemo(() => {
    return repairs.filter(r => r.paymentMethod === 'Unpaid' || r.status === 'Completed' || r.status === 'Picked Up');
  }, [repairs]);

  // Metrics
  const metrics = useMemo(() => {
    const total = debts.reduce((sum, d) => sum + d.totalAmount, 0);
    const outstanding = debts.reduce((sum, d) => sum + d.remainingAmount, 0);
    const paid = total - outstanding;
    return { total, outstanding, paid };
  }, [debts]);

  // Filtered debts list
  const filteredDebts = useMemo(() => {
    return debts.filter(d => {
      const matchesSearch = 
        d.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.customerPhone.includes(searchTerm) ||
        d.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'ALL' || d.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [debts, searchTerm, statusFilter]);

  // Action: Open Add modal
  const openAddModal = () => {
    setCustomerName('');
    setCustomerPhone('');
    setTotalAmount(0);
    setRemainingAmount(0);
    setDescription('');
    setDueDate('');
    setLinkedRepairId('');
    setIsAddModalOpen(true);
  };

  // Action: Prefill form from linked repair
  const handleRepairLinkSelect = (repairId: string) => {
    setLinkedRepairId(repairId);
    const repair = repairs.find(r => r.id === repairId);
    if (repair) {
      setCustomerName(repair.customerName);
      setCustomerPhone(repair.customerPhone);
      setTotalAmount(repair.price);
      setRemainingAmount(repair.price);
      setDescription(`TV Repair Balance: ${repair.deviceModel} (Ref: ${repair.serialNumber})`);
    }
  };

  // Action: Submit New Debt
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerPhone || totalAmount <= 0) {
      alert("Please provide customer details and valid total debt amount.");
      return;
    }
    await onAddDebt({
      customerName,
      customerPhone,
      totalAmount,
      remainingAmount,
      description,
      linkedRepairId: linkedRepairId || undefined,
      dueDate: dueDate || undefined,
      payments: [],
      createdBy: userEmail
    });
    setIsAddModalOpen(false);
  };

  // Action: Open Payment modal
  const openPaymentModal = (debt: Debt) => {
    setSelectedDebt(debt);
    setPaymentAmount(Math.min(debt.remainingAmount, 50000)); // Default payment suggestion
    setPaymentNote('Partial payment received');
    setPaymentDate(new Date().toISOString().split('T')[0]);
    setIsPaymentModalOpen(true);
  };

  // Action: Submit Payment
  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDebt || paymentAmount <= 0) return;

    if (paymentAmount > selectedDebt.remainingAmount) {
      alert(`Payment exceeds remaining debt amount of ${selectedDebt.remainingAmount.toLocaleString()} IQD.`);
      return;
    }

    const payment: DebtPayment = {
      id: crypto.randomUUID(),
      date: paymentDate,
      amount: paymentAmount,
      note: paymentNote,
      recordedBy: userEmail
    };

    const updatedRemaining = selectedDebt.remainingAmount - paymentAmount;
    const updatedDebt: Debt = {
      ...selectedDebt,
      remainingAmount: updatedRemaining,
      payments: [...selectedDebt.payments, payment],
    };

    await onUpdateDebt(updatedDebt);
    setIsPaymentModalOpen(false);
  };

  // Action: Open Edit modal
  const openEditModal = (debt: Debt) => {
    setSelectedDebt(debt);
    setCustomerName(debt.customerName);
    setCustomerPhone(debt.customerPhone);
    setTotalAmount(debt.totalAmount);
    setRemainingAmount(debt.remainingAmount);
    setDescription(debt.description);
    setDueDate(debt.dueDate || '');
    setLinkedRepairId(debt.linkedRepairId || '');
    setIsEditModalOpen(true);
  };

  // Action: Submit Edit
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDebt) return;

    const updatedDebt: Debt = {
      ...selectedDebt,
      customerName,
      customerPhone,
      totalAmount,
      remainingAmount,
      description,
      dueDate: dueDate || undefined,
      linkedRepairId: linkedRepairId || undefined
    };

    await onUpdateDebt(updatedDebt);
    setIsEditModalOpen(false);
  };

  // Action: Delete Debt
  const handleDeleteClick = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this debt file? This action is irreversible.")) {
      await onDeleteDebt(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Metric 1: Total Debt Registered */}
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/50 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-slate-400">Total Registered Credit</span>
            <div className="p-1.5 bg-indigo-500/10 rounded-lg border border-indigo-500/20 text-indigo-400">
              <Banknote className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-white font-mono">{metrics.total.toLocaleString()} <span className="text-xs">IQD</span></div>
            <p className="text-[10px] text-slate-400 mt-2">
              Sum of all registered unpaid invoices/services
            </p>
          </div>
        </div>

        {/* Metric 2: Remaining Outstanding */}
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/50 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-slate-400">Outstanding Receivable</span>
            <div className="p-1.5 bg-rose-500/10 rounded-lg border border-rose-500/20 text-rose-400">
              <BadgeAlert className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-rose-400 font-mono">{metrics.outstanding.toLocaleString()} <span className="text-xs">IQD</span></div>
            <p className="text-[10px] text-rose-300 mt-2 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
              Active debt currently waiting to be collected
            </p>
          </div>
        </div>

        {/* Metric 3: Total Recovered */}
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/50 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-medium text-slate-400">Debt Collected (Recovered)</span>
            <div className="p-1.5 bg-emerald-500/10 rounded-lg border border-emerald-500/20 text-emerald-400">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-emerald-400 font-mono">{metrics.paid.toLocaleString()} <span className="text-xs">IQD</span></div>
            <p className="text-[10px] text-emerald-300 mt-2 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Recovered capital through partial & full payments
            </p>
          </div>
        </div>
      </div>

      {/* Main Panel Controls */}
      <div className="bg-slate-800/40 p-6 rounded-xl border border-slate-700/50 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Status Tabs */}
          <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800 w-fit">
            {(['ALL', 'UNPAID', 'PARTIALLY_PAID', 'PAID'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  statusFilter === tab 
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/30' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab === 'ALL' && 'All Records'}
                {tab === 'UNPAID' && 'Unpaid'}
                {tab === 'PARTIALLY_PAID' && 'Partially Paid'}
                {tab === 'PAID' && 'Fully Paid'}
              </button>
            ))}
          </div>

          {/* Search bar and Action Button */}
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            <div className="relative w-full sm:w-64">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-500">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search customer, phone or info..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>

            <button
              onClick={openAddModal}
              className="w-full sm:w-auto flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-lg shadow-indigo-900/20"
            >
              <Plus className="w-4 h-4" />
              Log Customer Debt
            </button>
          </div>
        </div>

        {/* Debts List / Table */}
        {filteredDebts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center bg-slate-900/20 rounded-xl border border-slate-800 border-dashed">
            <Info className="w-10 h-10 text-slate-500 mb-3" />
            <p className="text-slate-300 font-medium text-sm">No debt records found</p>
            <p className="text-slate-500 text-xs mt-1">Try updating your filters or log a new debt account.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredDebts.map((debt) => {
              const paidPercent = Math.min(100, Math.max(0, Math.round(((debt.totalAmount - debt.remainingAmount) / debt.totalAmount) * 100)));
              
              return (
                <div 
                  key={debt.id} 
                  className={`p-5 rounded-xl border transition-all ${
                    debt.status === 'PAID' 
                      ? 'bg-emerald-950/10 border-emerald-900/30 hover:border-emerald-500/30' 
                      : debt.status === 'PARTIALLY_PAID'
                        ? 'bg-amber-950/10 border-amber-900/30 hover:border-amber-500/30'
                        : 'bg-slate-900/30 border-slate-700/60 hover:border-slate-600/70'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Customer Profile & Info */}
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-bold text-white text-base">{debt.customerName}</span>
                        <PhoneActions 
                          phoneNumber={debt.customerPhone} 
                          customerName={debt.customerName}
                          ticketOrContext={`Debt Balance (${debt.remainingAmount.toLocaleString()} IQD)`}
                          variant="compact"
                        />
                        
                        {/* Status Badge */}
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          debt.status === 'PAID' 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                            : debt.status === 'PARTIALLY_PAID'
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                              : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        }`}>
                          {debt.status === 'PAID' && 'Fully Settled'}
                          {debt.status === 'PARTIALLY_PAID' && 'Partially Paid'}
                          {debt.status === 'UNPAID' && 'Unpaid'}
                        </span>
                      </div>

                      <p className="text-xs text-slate-400 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-slate-500" />
                        <span>{debt.description}</span>
                      </p>

                      <div className="flex items-center gap-4 text-[10px] text-slate-500 font-medium">
                        <span>Created: {new Date(debt.createdAt).toLocaleDateString()}</span>
                        {debt.dueDate && (
                          <span className={`flex items-center gap-1 ${
                            new Date(debt.dueDate) < new Date() && debt.status !== 'PAID' ? 'text-rose-400 font-bold' : ''
                          }`}>
                            <Calendar className="w-3 h-3" />
                            Due Date: {new Date(debt.dueDate).toLocaleDateString()}
                          </span>
                        )}
                        {debt.linkedRepairId && (
                          <span className="bg-indigo-950/60 border border-indigo-900/40 text-indigo-300 px-1.5 py-0.5 rounded">
                            Linked to Repair Ticket
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Progress & Values */}
                    <div className="w-full lg:w-72 space-y-2 lg:text-right">
                      <div className="flex justify-between lg:justify-end gap-4 items-baseline">
                        <span className="text-xs text-slate-400">Outstanding:</span>
                        <span className="text-xl font-bold text-white font-mono">
                          {debt.remainingAmount.toLocaleString()} <span className="text-xs text-slate-400 font-normal">IQD</span>
                        </span>
                      </div>
                      
                      <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                        <span>Paid: {(debt.totalAmount - debt.remainingAmount).toLocaleString()} IQD</span>
                        <span>Total: {debt.totalAmount.toLocaleString()} IQD</span>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                        <div 
                          className={`h-full transition-all duration-500 rounded-full ${
                            debt.status === 'PAID' 
                              ? 'bg-emerald-500' 
                              : debt.status === 'PARTIALLY_PAID' 
                                ? 'bg-amber-500' 
                                : 'bg-rose-500'
                          }`}
                          style={{ width: `${paidPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-800/80">
                      {debt.status !== 'PAID' && (
                        <button
                          onClick={() => openPaymentModal(debt)}
                          className="flex-1 lg:flex-none flex items-center justify-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition-all shadow-md shadow-emerald-950/20"
                        >
                          <Coins className="w-3.5 h-3.5" />
                          Log Payment
                        </button>
                      )}

                      <button
                        onClick={() => openEditModal(debt)}
                        className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg border border-slate-700 transition-colors"
                        title="Edit Debt Record"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      {(userRole === 'OWNER' || userRole === 'ADMIN' || userRole === 'MANAGER') && (
                        <button
                          onClick={() => handleDeleteClick(debt.id)}
                          className="p-2 bg-slate-800/30 hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 rounded-lg border border-slate-800 hover:border-rose-900/30 transition-colors"
                          title="Delete Debt Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Payment History Sub-ledger */}
                  {debt.payments.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-800/50 space-y-1.5">
                      <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Payment Log History</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {debt.payments.map((p) => (
                          <div key={p.id} className="flex items-center justify-between p-2 rounded bg-slate-950/50 border border-slate-800 text-[11px] text-slate-400">
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-1.5 font-medium text-slate-300">
                                <span className="text-emerald-400 font-bold font-mono">+{p.amount.toLocaleString()} IQD</span>
                                {p.note && <span className="text-[10px] text-slate-500 italic">({p.note})</span>}
                              </div>
                              <span className="text-[9px] text-slate-600 font-medium">Recorded by: {p.recordedBy}</span>
                            </div>
                            <span className="text-[10px] font-mono text-slate-500">{new Date(p.date).toLocaleDateString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL 1: ADD DEBT */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl border border-slate-800 w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/80">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Banknote className="w-5 h-5 text-indigo-400" />
                Register New Customer Debt
              </h3>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              {/* Sync dropdown with unpaid repairs */}
              <div className="space-y-1 bg-indigo-950/20 border border-indigo-900/30 p-3 rounded-xl">
                <label className="text-xs font-semibold text-indigo-300 block">Link to Unpaid Workshop Repair Ticket (Optional)</label>
                <select
                  value={linkedRepairId}
                  onChange={(e) => handleRepairLinkSelect(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                >
                  <option value="">-- Choose repair to prefill customer and amount --</option>
                  {unpaidRepairs.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.customerName} - {r.deviceModel} ({r.price.toLocaleString()} IQD)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400">Customer Name</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    placeholder="e.g. Salim Mohammed"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400">Customer Phone</label>
                  <input
                    type="text"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    placeholder="e.g. 0770XXXXXXX"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400">Total Debt Amount (IQD)</label>
                  <input
                    type="number"
                    required
                    value={totalAmount || ''}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setTotalAmount(val);
                      setRemainingAmount(val); // By default, full amount is outstanding
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white font-mono focus:outline-none focus:border-indigo-500"
                    placeholder="Total invoice price"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400">Outstanding Balance (IQD)</label>
                  <input
                    type="number"
                    required
                    value={remainingAmount || ''}
                    onChange={(e) => setRemainingAmount(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white font-mono focus:outline-none focus:border-indigo-500"
                    placeholder="Outstanding amount"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">Description / Details</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 h-20 resize-none"
                  placeholder="e.g. Rest on LED backlights replacement for LG 55UM7100"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">Payment Due Date (Optional)</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-800 mt-4">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-semibold transition-colors"
                >
                  Create Debt Ledger
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: LOG PAYMENT */}
      {isPaymentModalOpen && selectedDebt && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl border border-slate-800 w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Coins className="w-5 h-5 text-emerald-400" />
                Record Debt Installment
              </h3>
              <button 
                onClick={() => setIsPaymentModalOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePaymentSubmit} className="p-6 space-y-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-1">
                <p className="text-[10px] text-slate-500 uppercase font-bold">Active Customer Balance</p>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-300 font-medium">{selectedDebt.customerName}</span>
                  <span className="text-base font-bold text-rose-400 font-mono">{selectedDebt.remainingAmount.toLocaleString()} IQD</span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">Payment Amount received (IQD)</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={selectedDebt.remainingAmount}
                  value={paymentAmount || ''}
                  onChange={(e) => setPaymentAmount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white font-mono focus:outline-none focus:border-indigo-500"
                />
                <div className="flex justify-end gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setPaymentAmount(selectedDebt.remainingAmount)}
                    className="text-[10px] text-indigo-400 hover:text-indigo-300 font-semibold bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-900/30"
                  >
                    Pay off full balance
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">Transaction Date</label>
                <input
                  type="date"
                  required
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">Transaction Note (Receipt Ref / Remarks)</label>
                <input
                  type="text"
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. Received cash at workshop desk"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-800 mt-4">
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-semibold transition-colors shadow-md shadow-emerald-950/20"
                >
                  Log Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: EDIT DEBT */}
      {isEditModalOpen && selectedDebt && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl border border-slate-800 w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/80">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-indigo-400" />
                Edit Debt Profile
              </h3>
              <button 
                onClick={() => setIsEditModalOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400">Customer Name</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400">Customer Phone</label>
                  <input
                    type="text"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400">Total Invoice Amount (IQD)</label>
                  <input
                    type="number"
                    required
                    value={totalAmount || ''}
                    onChange={(e) => setTotalAmount(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400">Remaining Balance (IQD)</label>
                  <input
                    type="number"
                    required
                    value={remainingAmount || ''}
                    onChange={(e) => setRemainingAmount(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 h-20 resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400">Payment Due Date (Optional)</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-800 mt-4">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-semibold transition-colors"
                >
                  Update Records
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
