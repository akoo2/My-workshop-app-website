import { InventoryItem } from '../types';
import { db } from '../firebase-client';
import { collection, doc, getDocs, setDoc, deleteDoc, query, onSnapshot } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../firebase-error-handler';

const COLLECTION_NAME = 'inventory';

export const getInventory = async (): Promise<InventoryItem[]> => {
  try {
    const q = query(collection(db, COLLECTION_NAME));
    const querySnapshot = await getDocs(q);
    const items: InventoryItem[] = [];
    querySnapshot.forEach((doc) => {
      items.push(doc.data() as InventoryItem);
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, COLLECTION_NAME);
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
  
  try {
    await setDoc(doc(db, COLLECTION_NAME, newItemId), newItem);
    return newItem;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, COLLECTION_NAME);
    throw error;
  }
};

export const updateInventoryItem = async (updatedItem: InventoryItem): Promise<void> => {
  const itemToUpdate = {
    ...updatedItem,
    lastUpdated: new Date().toISOString()
  };
  
  try {
    await setDoc(doc(db, COLLECTION_NAME, itemToUpdate.id), itemToUpdate, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION_NAME}/${itemToUpdate.id}`);
    throw error;
  }
};

export const deleteInventoryItem = async (id: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTION_NAME}/${id}`);
    throw error;
  }
};
