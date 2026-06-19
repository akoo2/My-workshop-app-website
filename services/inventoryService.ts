import { InventoryItem } from '../types';

const STORAGE_KEY = 'stockmaster_inventory';

const getStoredInventory = (): InventoryItem[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

const saveInventory = (items: InventoryItem[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

export const getInventory = async (): Promise<InventoryItem[]> => {
  return getStoredInventory();
};

export const addInventoryItem = async (item: Omit<InventoryItem, 'id' | 'lastUpdated'>): Promise<InventoryItem> => {
  const newItemId = crypto.randomUUID();
  const newItem: InventoryItem = {
    ...item,
    id: newItemId,
    lastUpdated: new Date().toISOString()
  };
  
  const items = getStoredInventory();
  items.push(newItem);
  saveInventory(items);
  return newItem;
};

export const updateInventoryItem = async (updatedItem: InventoryItem): Promise<void> => {
  const itemToUpdate = {
    ...updatedItem,
    lastUpdated: new Date().toISOString()
  };
  
  const items = getStoredInventory();
  const index = items.findIndex(i => i.id === itemToUpdate.id);
  if (index !== -1) {
    items[index] = itemToUpdate;
    saveInventory(items);
  }
};

export const deleteInventoryItem = async (id: string): Promise<void> => {
  const items = getStoredInventory();
  const filtered = items.filter(i => i.id !== id);
  saveInventory(filtered);
};

