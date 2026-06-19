import { RepairRecord } from '../types';

const STORAGE_KEY = 'stockmaster_repairs';

const getStoredRepairs = (): RepairRecord[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

const saveRepairs = (records: RepairRecord[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
};

export const getRepairs = async (): Promise<RepairRecord[]> => {
  return getStoredRepairs();
};

export const addRepair = async (repair: Omit<RepairRecord, 'id'>): Promise<RepairRecord> => {
  const newRepairId = crypto.randomUUID();
  const newRepair: RepairRecord = {
    ...repair,
    id: newRepairId,
  };
  
  const records = getStoredRepairs();
  records.push(newRepair);
  saveRepairs(records);
  return newRepair;
};

export const updateRepair = async (updatedRepair: RepairRecord): Promise<void> => {
  const records = getStoredRepairs();
  const index = records.findIndex(r => r.id === updatedRepair.id);
  if (index !== -1) {
    records[index] = updatedRepair;
    saveRepairs(records);
  }
};

export const deleteRepair = async (id: string): Promise<void> => {
  const records = getStoredRepairs();
  const filtered = records.filter(r => r.id !== id);
  saveRepairs(filtered);
};
