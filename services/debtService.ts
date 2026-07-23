import { collection, doc, getDocs, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';
import { Debt } from '../types';

const COLLECTION_NAME = 'debts';

export const getDebts = async (): Promise<Debt[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, COLLECTION_NAME));
    const records: Debt[] = [];
    querySnapshot.forEach((docSnap) => {
      records.push(docSnap.data() as Debt);
    });
    // Sort by created date descending
    return records.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.error("Error getting debts from Firestore:", error);
    return [];
  }
};

export const addDebt = async (debt: Omit<Debt, 'id' | 'createdAt' | 'status'>): Promise<Debt> => {
  const newDebtId = crypto.randomUUID();
  const newDebt: Debt = {
    ...debt,
    id: newDebtId,
    createdAt: new Date().toISOString(),
    status: debt.remainingAmount === 0 ? 'PAID' : (debt.remainingAmount < debt.totalAmount ? 'PARTIALLY_PAID' : 'UNPAID')
  };
  
  await setDoc(doc(db, COLLECTION_NAME, newDebtId), newDebt);
  return newDebt;
};

export const updateDebt = async (updatedDebt: Debt): Promise<void> => {
  const status = updatedDebt.remainingAmount <= 0 
    ? 'PAID' 
    : (updatedDebt.remainingAmount < updatedDebt.totalAmount ? 'PARTIALLY_PAID' : 'UNPAID');
    
  const savedDebt: Debt = {
    ...updatedDebt,
    status
  };
  await setDoc(doc(db, COLLECTION_NAME, updatedDebt.id), savedDebt);
};

export const deleteDebt = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTION_NAME, id));
};
