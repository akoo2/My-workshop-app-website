import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { InventoryTable } from './components/InventoryTable';
import { InventoryForm } from './components/InventoryForm';
import { RepairsView } from './components/RepairsView';
import { RepairForm } from './components/RepairForm';
import { AISearch } from './components/AISearch';
import { Login } from './components/Login';
import { SecurityPanel } from './components/SecurityPanel';
import { UserManagement } from './components/UserManagement';
import { ViewState, InventoryItem, RepairRecord, User } from './types';
import { getInventory, addInventoryItem, updateInventoryItem, deleteInventoryItem } from './services/inventoryService';
import { getRepairs, addRepair, updateRepair, deleteRepair } from './services/repairService';
import { getSessionUser, clearSession, subscribeToAuthChanges } from './services/authService';
import { Loader2 } from 'lucide-react';

const INACTIVITY_LIMIT_MS = 5 * 60 * 1000; // 5 minutes

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authInitialized, setAuthInitialized] = useState(false);
  const [currentView, setCurrentView] = useState<ViewState>('DASHBOARD');
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [repairs, setRepairs] = useState<RepairRecord[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modals state
  const [isInventoryFormOpen, setIsInventoryFormOpen] = useState(false);
  const [isRepairFormOpen, setIsRepairFormOpen] = useState(false);
  
  // Edit state
  const [editingItem, setEditingItem] = useState<InventoryItem | undefined>(undefined);
  const [editingRepair, setEditingRepair] = useState<RepairRecord | undefined>(undefined);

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

  // --- Data Loading ---
  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [invData, repData] = await Promise.all([getInventory(), getRepairs()]);
      setItems(invData);
      setRepairs(repData);
    } catch (error) {
      console.error("Failed to load data", error);
    } finally {
      setLoading(false);
    }
  };

  // --- Inventory Handlers ---
  const handleAddItem = async (itemData: any) => {
    const newItem = await addInventoryItem(itemData);
    setItems(prev => [newItem, ...prev]);
  };

  const handleFormUpdate = async (itemData: any) => {
    if (!editingItem) return;
    await handleQuickUpdate(editingItem.id, itemData);
    setEditingItem(undefined);
  };

  const handleQuickUpdate = async (id: string, updates: Partial<InventoryItem>) => {
    const originalItem = items.find(i => i.id === id);
    if (!originalItem) return;

    const updatedItem = { ...originalItem, ...updates };
    setItems(prev => prev.map(i => i.id === id ? updatedItem : i));
    
    try {
      await updateInventoryItem(updatedItem);
    } catch (error) {
      console.error("Failed to update item", error);
      setItems(prev => prev.map(i => i.id === id ? originalItem : i));
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      await deleteInventoryItem(id);
      setItems(prev => prev.filter(i => i.id !== id));
    }
  };

  // --- Repair Handlers ---
  const handleAddRepair = async (repairData: any) => {
    const newRepair = await addRepair(repairData);
    setRepairs(prev => [newRepair, ...prev]);
  };

  const handleUpdateRepair = async (repairData: any) => {
    if (!editingRepair) return;
    const updated = { ...editingRepair, ...repairData };
    
    // Optimistic
    setRepairs(prev => prev.map(r => r.id === editingRepair.id ? updated : r));
    
    try {
        await updateRepair(updated);
    } catch(err) {
        console.error("Failed to update repair", err);
        // Revert logic would go here
    }
    setEditingRepair(undefined);
  };

  const handleDeleteRepair = async (id: string) => {
    if (confirm('Delete this repair record?')) {
      await deleteRepair(id);
      setRepairs(prev => prev.filter(r => r.id !== id));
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
        <p className="text-slate-400 font-mono text-sm tracking-widest animate-pulse">ESTABLISHING SECURE CONNECTION...</p>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <div className="flex bg-slate-50 min-h-screen">
      <Sidebar 
        currentView={currentView} 
        onChangeView={setCurrentView} 
        user={user}
        onLogout={handleLogout}
      />
      
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-7xl mx-auto h-full">
          {/* Header */}
          <div className="mb-8 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {currentView === 'DASHBOARD' && 'Overview'}
                {currentView === 'INVENTORY' && 'Stock Management'}
                {currentView === 'REPAIRS' && 'Repair Service Log'}
                {currentView === 'AI_ASSISTANT' && 'AI Assistant'}
                {currentView === 'SECURITY_PANEL' && 'Security Command Center'}
                {currentView === 'USER_MANAGEMENT' && 'Access Management'}
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                {currentView === 'DASHBOARD' && 'Real-time metrics from live server'}
                {currentView === 'INVENTORY' && 'Manage your electronic parts database'}
                {currentView === 'REPAIRS' && 'Track serviced TVs, serial numbers, and diagnosis'}
                {currentView === 'AI_ASSISTANT' && 'Ask questions about your inventory'}
                {currentView === 'SECURITY_PANEL' && 'Real-time threat monitoring and network analysis'}
                {currentView === 'USER_MANAGEMENT' && 'Manage system access'}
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
                    onAdd={openAddRepair}
                    onEdit={openEditRepair}
                    onDelete={handleDeleteRepair}
                    userRole={user.role}
                />
              )}
              {currentView === 'AI_ASSISTANT' && <AISearch inventory={items} />}
              {currentView === 'SECURITY_PANEL' && (user.role === 'ADMIN' || user.role === 'OWNER') && <SecurityPanel />}
              {currentView === 'USER_MANAGEMENT' && (user.role === 'ADMIN' || user.role === 'OWNER') && <UserManagement currentUser={user} />}
            </div>
          )}
        </div>
      </main>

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
        />
      )}
    </div>
  );
};

export default App;