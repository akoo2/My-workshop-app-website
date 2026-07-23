import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { InventoryTable } from './components/InventoryTable';
import { InventoryForm } from './components/InventoryForm';
import { RepairsView } from './components/RepairsView';
import { RepairForm } from './components/RepairForm';
import { Login } from './components/Login';
import { SecurityPanel } from './components/SecurityPanel';
import { UserManagement } from './components/UserManagement';
import { FinanceView } from './components/FinanceView';
import { WorkbenchView } from './components/WorkbenchView';
import { DebtTrackerView } from './components/DebtTrackerView';
import { MobileAIAssistant } from './components/MobileAIAssistant';
import { BackupView } from './components/BackupView';
import { triggerAutoBackupIfNeeded } from './services/backupService';
import { ViewState, InventoryItem, RepairRecord, User, Debt } from './types';
import { getInventory, addInventoryItem, updateInventoryItem, deleteInventoryItem } from './services/inventoryService';
import { getRepairs, addRepair, updateRepair, deleteRepair } from './services/repairService';
import { getDebts, addDebt, updateDebt, deleteDebt } from './services/debtService';
import { getSessionUser, clearSession, subscribeToAuthChanges } from './services/authService';
import { logSecurityEvent, evaluateTechnicianAction, subscribeToWarnings, clearActiveWarning, GuardrailWarning } from './services/securityService';
import { Loader2, Menu, AlertTriangle, ShieldAlert } from 'lucide-react';

const INACTIVITY_LIMIT_MS = 5 * 60 * 1000; // 5 minutes

const App: React.FC = () => {
  const initialUser = getSessionUser();
  const [user, setUser] = useState<User | null>(initialUser);
  const [authInitialized, setAuthInitialized] = useState<boolean>(true);
  const [currentView, setCurrentView] = useState<ViewState>('DASHBOARD');
  
  // Instant cache initialization to eliminate loading delay
  const [items, setItems] = useState<InventoryItem[]>(() => {
    try {
      const cached = localStorage.getItem('sm_cache_inventory');
      return cached ? JSON.parse(cached) : [];
    } catch { return []; }
  });
  const [repairs, setRepairs] = useState<RepairRecord[]>(() => {
    try {
      const cached = localStorage.getItem('sm_cache_repairs');
      return cached ? JSON.parse(cached) : [];
    } catch { return []; }
  });
  const [debts, setDebts] = useState<Debt[]>(() => {
    try {
      const cached = localStorage.getItem('sm_cache_debts');
      return cached ? JSON.parse(cached) : [];
    } catch { return []; }
  });

  const [loading, setLoading] = useState(false);
  
  // Modals state
  const [isInventoryFormOpen, setIsInventoryFormOpen] = useState(false);
  const [isRepairFormOpen, setIsRepairFormOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Edit state
  const [editingItem, setEditingItem] = useState<InventoryItem | undefined>(undefined);
  const [editingRepair, setEditingRepair] = useState<RepairRecord | undefined>(undefined);
  const [securityWarning, setSecurityWarning] = useState<GuardrailWarning | null>(null);

  // Inactivity Timer Refs
  const inactivityTimer = useRef<NodeJS.Timeout | null>(null);

  // --- Auth & Security ---
  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((u) => {
      setUser(u);
      setAuthInitialized(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToWarnings((warning) => {
      setSecurityWarning(warning);
    });
    return () => unsubscribe();
  }, []);
  
  const handleLogout = async () => {
    await clearSession();
    setUser(null);
    setCurrentView('DASHBOARD');
  };

  const resetInactivityTimer = () => {
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    if (user) {
      inactivityTimer.current = setTimeout(() => {
        handleLogout();
        alert("Session terminated due to inactivity.");
      }, INACTIVITY_LIMIT_MS);
    }
  };

  useEffect(() => {
    if (!user) return;

    // Listeners for activity
    const events = ['mousemove', 'keypress', 'click', 'scroll'];
    const handler = () => resetInactivityTimer();
    
    events.forEach(event => window.addEventListener(event, handler));
    resetInactivityTimer(); // Start timer

    return () => {
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
      events.forEach(event => window.removeEventListener(event, handler));
    };
  }, [user]);

  // Sync state to local cache helper
  const updateLocalCache = (inv?: InventoryItem[], rep?: RepairRecord[], dbt?: Debt[]) => {
    try {
      if (inv) localStorage.setItem('sm_cache_inventory', JSON.stringify(inv));
      if (rep) localStorage.setItem('sm_cache_repairs', JSON.stringify(rep));
      if (dbt) localStorage.setItem('sm_cache_debts', JSON.stringify(dbt));
    } catch (e) {
      console.warn("Failed to update local cache:", e);
    }
  };

  // Automatically persist state updates to local cache for instant zero-latency loads
  useEffect(() => {
    if (items.length > 0) updateLocalCache(items, undefined, undefined);
  }, [items]);

  useEffect(() => {
    if (repairs.length > 0) updateLocalCache(undefined, repairs, undefined);
  }, [repairs]);

  useEffect(() => {
    if (debts.length > 0) updateLocalCache(undefined, undefined, debts);
  }, [debts]);

  // --- Data Loading ---
  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    try {
      const [invData, repData, debtData] = await Promise.all([getInventory(), getRepairs(), getDebts()]);
      setItems(invData);
      setRepairs(repData);
      setDebts(debtData);
      updateLocalCache(invData, repData, debtData);
    } catch (error) {
      console.error("Failed to load data", error);
    } finally {
      setLoading(false);
    }
  };

  // --- Sync / Backup Trigger ---
  const triggerSync = () => {
    triggerAutoBackupIfNeeded().catch((e) => {
      console.warn("Automated background backup attempt failed:", e);
    });
  };

  // --- Inventory Handlers ---
  const handleAddItem = async (itemData: any) => {
    if (!evaluateTechnicianAction('INVENTORY_MUTATION', itemData)) return;
    const newItem = await addInventoryItem(itemData);
    setItems(prev => [newItem, ...prev]);
    await logSecurityEvent('INVENTORY_MUTATION', `Added inventory item: "${newItem.name}" (${newItem.category}) with stock level: ${newItem.quantity}.`);
    triggerSync();
  };

  const handleFormUpdate = async (itemData: any) => {
    if (!editingItem) return;
    if (!evaluateTechnicianAction('INVENTORY_MUTATION', itemData)) return;
    await handleQuickUpdate(editingItem.id, itemData);
    setEditingItem(undefined);
  };

  const handleQuickUpdate = async (id: string, updates: Partial<InventoryItem>) => {
    const originalItem = items.find(i => i.id === id);
    if (!originalItem) return;

    const updatedItem = { ...originalItem, ...updates };
    if (!evaluateTechnicianAction('INVENTORY_MUTATION', updatedItem)) return;
    setItems(prev => prev.map(i => i.id === id ? updatedItem : i));
    
    try {
      await updateInventoryItem(updatedItem);
      await logSecurityEvent('INVENTORY_MUTATION', `Inventory item "${updatedItem.name}" updated (Qty: ${originalItem.quantity} -> ${updatedItem.quantity}, Price: ${updatedItem.price} IQD).`);
      triggerSync();
    } catch (error) {
      console.error("Failed to update item", error);
      setItems(prev => prev.map(i => i.id === id ? originalItem : i));
    }
  };

  const handleDeleteItem = async (id: string) => {
    const item = items.find(i => i.id === id);
    if (!item) return;
    if (!evaluateTechnicianAction('DELETE_INVENTORY', item)) return;
    if (confirm('Are you sure you want to delete this item?')) {
      await deleteInventoryItem(id);
      setItems(prev => prev.filter(i => i.id !== id));
      await logSecurityEvent('INVENTORY_MUTATION', `Deleted inventory item: "${item.name}" (SKU: ${item.sku || 'N/A'}).`);
      triggerSync();
    }
  };

  // --- Repair Handlers ---
  const handleAddRepair = async (repairData: any) => {
    if (!evaluateTechnicianAction('REPAIR_MUTATION', repairData)) return;
    const newRepair = await addRepair(repairData);
    setRepairs(prev => [newRepair, ...prev]);
    
    await logSecurityEvent('REPAIR_MUTATION', `Logged new repair: ${newRepair.deviceModel} for ${newRepair.customerName}. Status: ${newRepair.status}. Assigned Tech: ${newRepair.assignedTechnicianName || 'Unassigned'}.`);

    // Auto deduct inventory stock if a part was checked out
    if (repairData.usedPartId) {
      const deductQty = Number(repairData.usedPartQuantity) || 1;
      const part = items.find(i => i.id === repairData.usedPartId);
      if (part) {
        const updatedQty = Math.max(0, part.quantity - deductQty);
        setItems(prev => prev.map(i => i.id === part.id ? { ...i, quantity: updatedQty } : i));
        await updateInventoryItem({ ...part, quantity: updatedQty });
        await logSecurityEvent('INVENTORY_MUTATION', `Auto-deducted ${deductQty} unit(s) of "${part.name}" due to checkout for repair of ${newRepair.customerName}.`);
      }
    }
    triggerSync();
  };

  const handleUpdateRepair = async (repairData: any) => {
    if (!editingRepair) return;
    const updated = { ...editingRepair, ...repairData };
    if (!evaluateTechnicianAction('REPAIR_MUTATION', updated)) return;
    
    // Optimistic
    setRepairs(prev => prev.map(r => r.id === editingRepair.id ? updated : r));
    
    try {
        await updateRepair(updated);
        await logSecurityEvent('REPAIR_MUTATION', `Updated repair details for ${updated.customerName} (${updated.deviceModel}). Status: ${updated.status}. Assigned Tech: ${updated.assignedTechnicianName || 'Unassigned'}.`);

        // Handle part linking & quantity changes
        const oldPartId = editingRepair.usedPartId;
        const oldQty = Number(editingRepair.usedPartQuantity) || (oldPartId ? 1 : 0);
        
        const newPartId = repairData.usedPartId;
        const newQty = Number(repairData.usedPartQuantity) || (newPartId ? 1 : 0);

        if (oldPartId !== newPartId) {
          // 1. Return old part if it existed
          if (oldPartId) {
            const oldPart = items.find(i => i.id === oldPartId);
            if (oldPart) {
              const updatedQty = oldPart.quantity + oldQty;
              setItems(prev => prev.map(i => i.id === oldPart.id ? { ...i, quantity: updatedQty } : i));
              await updateInventoryItem({ ...oldPart, quantity: updatedQty });
              await logSecurityEvent('INVENTORY_MUTATION', `Returned ${oldQty} unit(s) of "${oldPart.name}" back to stock (unlinked/replaced in repair of ${updated.customerName}).`);
            }
          }

          // 2. Deduct new part if selected
          if (newPartId) {
            const newPart = items.find(i => i.id === newPartId);
            if (newPart) {
              const updatedQty = Math.max(0, newPart.quantity - newQty);
              setItems(prev => prev.map(i => i.id === newPart.id ? { ...i, quantity: updatedQty } : i));
              await updateInventoryItem({ ...newPart, quantity: updatedQty });
              await logSecurityEvent('INVENTORY_MUTATION', `Deducted ${newQty} unit(s) of "${newPart.name}" from stock (linked to repair of ${updated.customerName}).`);
            }
          }
        } else if (newPartId && oldQty !== newQty) {
          // Same part, quantity changed
          const diff = newQty - oldQty;
          const part = items.find(i => i.id === newPartId);
          if (part) {
            const updatedQty = Math.max(0, part.quantity - diff);
            setItems(prev => prev.map(i => i.id === part.id ? { ...i, quantity: updatedQty } : i));
            await updateInventoryItem({ ...part, quantity: updatedQty });
            await logSecurityEvent('INVENTORY_MUTATION', `Adjusted stock for "${part.name}" by ${-diff} unit(s) for repair of ${updated.customerName}.`);
          }
        }
        triggerSync();
    } catch(err) {
        console.error("Failed to update repair", err);
    }
    setEditingRepair(undefined);
  };

  const handleDeleteRepair = async (id: string) => {
    const repair = repairs.find(r => r.id === id);
    if (!repair) return;
    if (!evaluateTechnicianAction('DELETE_REPAIR', repair)) return;

    if (confirm('Delete this repair record?')) {
      await deleteRepair(id);
      setRepairs(prev => prev.filter(r => r.id !== id));
      await logSecurityEvent('REPAIR_MUTATION', `Deleted repair record for ${repair.customerName} (${repair.deviceModel}).`);

      // Return the linked part to stock if it existed
      if (repair.usedPartId) {
        const qtyToReturn = Number(repair.usedPartQuantity) || 1;
        const part = items.find(i => i.id === repair.usedPartId);
        if (part) {
          const updatedQty = part.quantity + qtyToReturn;
          setItems(prev => prev.map(i => i.id === part.id ? { ...i, quantity: updatedQty } : i));
          await updateInventoryItem({ ...part, quantity: updatedQty });
          await logSecurityEvent('INVENTORY_MUTATION', `Returned ${qtyToReturn} unit(s) of "${part.name}" back to stock due to deletion of repair ticket.`);
        }
      }
      triggerSync();
    }
  };

  // --- Debt Handlers ---
  const handleAddDebt = async (debtData: Omit<Debt, 'id' | 'createdAt' | 'status'>) => {
    if (!evaluateTechnicianAction('DEBT_MUTATION', debtData)) return;
    try {
      const newDebt = await addDebt(debtData);
      setDebts(prev => [newDebt, ...prev]);
      await logSecurityEvent('DEBT_MUTATION', `Created debt ledger: ${newDebt.totalAmount.toLocaleString()} IQD for ${newDebt.customerName}.`);
      triggerSync();
    } catch (err) {
      console.error("Failed to add debt", err);
    }
  };

  const handleUpdateDebt = async (updatedDebt: Debt) => {
    if (!evaluateTechnicianAction('DEBT_MUTATION', updatedDebt)) return;
    try {
      await updateDebt(updatedDebt);
      setDebts(prev => prev.map(d => d.id === updatedDebt.id ? updatedDebt : d));
      await logSecurityEvent('DEBT_MUTATION', `Updated debt ledger for ${updatedDebt.customerName} (Remaining balance: ${updatedDebt.remainingAmount.toLocaleString()} IQD).`);
      triggerSync();
    } catch (err) {
      console.error("Failed to update debt", err);
    }
  };

  const handleDeleteDebt = async (id: string) => {
    const debt = debts.find(d => d.id === id);
    if (!debt) return;
    if (!evaluateTechnicianAction('DELETE_DEBT', debt)) return;
    try {
      await deleteDebt(id);
      setDebts(prev => prev.filter(d => d.id !== id));
      await logSecurityEvent('DEBT_MUTATION', `Deleted debt ledger of ${debt.customerName} (Original amount: ${debt.totalAmount.toLocaleString()} IQD).`);
      triggerSync();
    } catch (err) {
      console.error("Failed to delete debt", err);
    }
  };

  // --- Modal Controllers ---
  const openAddInventory = () => {
    setEditingItem(undefined);
    setIsInventoryFormOpen(true);
  };

  const openEditInventory = (item: InventoryItem) => {
    setEditingItem(item);
    setIsInventoryFormOpen(true);
  };

  const openAddRepair = () => {
    setEditingRepair(undefined);
    setIsRepairFormOpen(true);
  };

  const openEditRepair = (repair: RepairRecord) => {
    setEditingRepair(repair);
    setIsRepairFormOpen(true);
  };

  // Render Login if no user
  if (!authInitialized) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-500 mb-4" />
        <p className="text-slate-500 font-medium text-sm animate-pulse">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <div className="flex bg-slate-50 min-h-screen relative overflow-hidden">
      <Sidebar 
        currentView={currentView} 
        onChangeView={setCurrentView} 
        user={user}
        onLogout={handleLogout}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Mobile and Tablet Top Header Navigation */}
        <header className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between lg:hidden shadow-md z-10">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-200 transition-colors focus:outline-none"
            >
              <Menu className="w-6 h-6" />
            </button>
            <span className="font-bold tracking-tight text-sm">FlowRepairTv</span>
          </div>
          <div className="text-[10px] bg-indigo-600 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider text-white">
            {currentView.replace('_', ' ')}
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto h-full">
            {/* Active Security Guardrail Banner */}
            {securityWarning && (
              <div className={`p-4 mb-6 rounded-xl border-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl animate-bounce transition-all duration-300 ${
                securityWarning.level === 'CRITICAL'
                  ? 'bg-rose-50 border-rose-500 text-rose-900'
                  : 'bg-amber-50 border-amber-500 text-amber-900'
              }`}>
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg flex-shrink-0 ${securityWarning.level === 'CRITICAL' ? 'bg-rose-100' : 'bg-amber-100'}`}>
                    <AlertTriangle className={`w-5 h-5 ${securityWarning.level === 'CRITICAL' ? 'text-rose-600' : 'text-amber-600'}`} />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-xs tracking-wider uppercase flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4" />
                      {securityWarning.level === 'CRITICAL' ? 'Security Firewall Bypass Blocked' : 'Security Guardrail Warning'}
                    </h4>
                    <p className="text-xs font-semibold mt-1 leading-relaxed">
                      {securityWarning.message}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className="text-[10px] bg-slate-900/10 px-1.5 py-0.5 rounded font-mono">
                        Incident ID: {securityWarning.timestamp.split('T')[1].slice(0, 8)}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        Activity committed to cloud ledger logs.
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={clearActiveWarning}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shadow ${
                    securityWarning.level === 'CRITICAL'
                      ? 'bg-rose-600 hover:bg-rose-700 text-white'
                      : 'bg-amber-600 hover:bg-amber-700 text-white'
                  }`}
                >
                  Acknowledge & Clear Alert
                </button>
              </div>
            )}

            {/* Header */}
            <div className="mb-6 md:mb-8 flex flex-col md:flex-row md:justify-between md:items-center gap-2">
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-slate-900">
                  {currentView === 'DASHBOARD' && 'Overview'}
                  {currentView === 'INVENTORY' && 'Stock Management'}
                  {currentView === 'REPAIRS' && 'Repair Service Log'}
                  {currentView === 'DEBT_TRACKER' && 'Debt Tracker Ledger'}
                  {currentView === 'WORKBENCH' && 'Workshop Tools Bench'}
                  {currentView === 'SECURITY_PANEL' && 'Security Settings'}
                  {currentView === 'USER_MANAGEMENT' && 'Access Management'}
                  {currentView === 'FINANCE' && 'Financial Overview'}
                  {currentView === 'BACKUP' && 'Cloud Backup'}
                </h1>
                <p className="text-slate-500 text-xs md:text-sm mt-1">
                  {currentView === 'DASHBOARD' && 'Real-time metrics from live server'}
                  {currentView === 'INVENTORY' && 'Manage your electronic parts database'}
                  {currentView === 'REPAIRS' && 'Track serviced TVs, serial numbers, and diagnosis'}
                  {currentView === 'DEBT_TRACKER' && 'Track client outstanding balances and register incoming payments'}
                  {currentView === 'WORKBENCH' && 'Interactive calculators, symptoms guide, task flow & note scratchpad'}
                  {currentView === 'SECURITY_PANEL' && 'Manage IPs and view access logs'}
                  {currentView === 'USER_MANAGEMENT' && 'Manage system access'}
                  {currentView === 'FINANCE' && 'Owner-exclusive revenue and asset valuation'}
                  {currentView === 'BACKUP' && 'Manage automated Google Drive synchronization'}
                </p>
              </div>
            </div>

            {loading ? (
              <div className="flex h-64 items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
              </div>
            ) : (
              <div className="fade-in">
                {currentView === 'DASHBOARD' && <Dashboard items={items} repairs={repairs} userRole={user.role} />}
                {currentView === 'INVENTORY' && (
                  <InventoryTable 
                    items={items} 
                    repairs={repairs}
                    onAdd={openAddInventory} 
                    onEdit={openEditInventory} 
                    onDelete={handleDeleteItem}
                    onQuickUpdate={handleQuickUpdate}
                    userRole={user.role}
                  />
                )}
                {currentView === 'REPAIRS' && (
                  <RepairsView 
                      repairs={repairs}
                      inventoryItems={items}
                      onAdd={openAddRepair}
                      onEdit={openEditRepair}
                      onDelete={handleDeleteRepair}
                      userRole={user.role}
                      userEmail={user.username}
                  />
                )}
                {currentView === 'DEBT_TRACKER' && (
                  <DebtTrackerView 
                    debts={debts}
                    repairs={repairs}
                    onAddDebt={handleAddDebt}
                    onUpdateDebt={handleUpdateDebt}
                    onDeleteDebt={handleDeleteDebt}
                    userRole={user.role}
                    userEmail={user.username}
                  />
                )}
                {currentView === 'WORKBENCH' && <WorkbenchView />}
                {currentView === 'SECURITY_PANEL' && (user.role === 'ADMIN' || user.role === 'OWNER') && <SecurityPanel />}
                {currentView === 'USER_MANAGEMENT' && (user.role === 'ADMIN' || user.role === 'OWNER') && <UserManagement currentUser={user} />}
                {currentView === 'FINANCE' && user.role === 'OWNER' && <FinanceView repairs={repairs} inventory={items} />}
                {currentView === 'BACKUP' && user.role === 'OWNER' && <BackupView currentUser={user} />}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Portable Bench AI Assistant (FAB Overlay) */}
      <MobileAIAssistant />

      {/* Inventory Modal */}
      {isInventoryFormOpen && (
        <InventoryForm 
          onClose={() => setIsInventoryFormOpen(false)} 
          onSubmit={editingItem ? handleFormUpdate : handleAddItem}
          initialData={editingItem}
        />
      )}

      {/* Repair Modal */}
      {isRepairFormOpen && (
        <RepairForm 
          onClose={() => setIsRepairFormOpen(false)}
          onSubmit={editingRepair ? handleUpdateRepair : handleAddRepair}
          initialData={editingRepair}
          currentUser={user}
        />
      )}
    </div>
  );
};

export default App;