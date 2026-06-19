import { RepairRecord } from '../types';
import { db } from '../firebase-client';
import { collection, doc, getDocs, setDoc, deleteDoc, query } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../firebase-error-handler';

const COLLECTION_NAME = 'repairs';

export const getRepairs = async (): Promise<RepairRecord[]> => {
  try {
    const q = query(collection(db, COLLECTION_NAME));
    const querySnapshot = await getDocs(q);
    const records: RepairRecord[] = [];
    querySnapshot.forEach((doc) => {
      records.push(doc.data() as RepairRecord);
    });
    return records;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, COLLECTION_NAME);
    return [];
  }
};

export const addRepair = async (repair: Omit<RepairRecord, 'id'>): Promise<RepairRecord> => {
  const newRepairId = crypto.randomUUID();
  const newRepair: RepairRecord = {
    ...repair,
    id: newRepairId,
  };
  
  try {
    await setDoc(doc(db, COLLECTION_NAME, newRepairId), newRepair);
    return newRepair;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, COLLECTION_NAME);
    throw error;
  }
};

export const updateRepair = async (updatedRepair: RepairRecord): Promise<void> => {
  try {
    await setDoc(doc(db, COLLECTION_NAME, updatedRepair.id), updatedRepair, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION_NAME}/${updatedRepair.id}`);
    throw error;
  }
};

export const deleteRepair = async (id: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTION_NAME}/${id}`);
    throw error;
  }
};
