import { collection, doc, getDocs, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';
import { RepairRecord } from '../types';

const COLLECTION_NAME = 'repairs';

export const getRepairs = async (): Promise<RepairRecord[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, COLLECTION_NAME));
    const records: RepairRecord[] = [];
    querySnapshot.forEach((docSnap) => {
      records.push(docSnap.data() as RepairRecord);
    });
    return records;
  } catch (error) {
    console.error("Error getting repairs from Firestore:", error);
    // Return empty list as fallback
    return [];
  }
};

export const addRepair = async (repair: Omit<RepairRecord, 'id'>): Promise<RepairRecord> => {
  const newRepairId = crypto.randomUUID();
  const newRepair: RepairRecord = {
    ...repair,
    id: newRepairId,
  };
  
  await setDoc(doc(db, COLLECTION_NAME, newRepairId), newRepair);
  return newRepair;
};

export const updateRepair = async (updatedRepair: RepairRecord): Promise<void> => {
  await setDoc(doc(db, COLLECTION_NAME, updatedRepair.id), updatedRepair);
};

export const deleteRepair = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTION_NAME, id));
};
