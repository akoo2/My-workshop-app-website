import { collection, doc, getDocs, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';
import { InventoryItem } from '../types';

const COLLECTION_NAME = 'inventory';

export const getInventory = async (): Promise<InventoryItem[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, COLLECTION_NAME));
    const items: InventoryItem[] = [];
    querySnapshot.forEach((docSnap) => {
      items.push(docSnap.data() as InventoryItem);
    });
    return items;
  } catch (error) {
    console.error("Error getting inventory from Firestore:", error);
    // Return empty list as fallback
    return [];
  }
};

export const addInventoryItem = async (item: Omit<InventoryItem, 'id' | 'lastUpdated'>): Promise<InventoryItem> => {
  const newItemId = crypto.randomUUID();
  const newItem: InventoryItem = {
    ...item,
    id: newItemId,
    lastUpdated: new Date().toISOString()
  };
  
  await setDoc(doc(db, COLLECTION_NAME, newItemId), newItem);
  return newItem;
};

export const updateInventoryItem = async (updatedItem: InventoryItem): Promise<void> => {
  const itemToUpdate = {
    ...updatedItem,
    lastUpdated: new Date().toISOString()
  };
  await setDoc(doc(db, COLLECTION_NAME, itemToUpdate.id), itemToUpdate);
};

export const deleteInventoryItem = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTION_NAME, id));
};
