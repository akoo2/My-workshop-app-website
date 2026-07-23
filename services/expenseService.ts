import { DailyExpense } from '../types';

const STORAGE_KEY = 'stockmaster_daily_expenses';

const INITIAL_EXPENSES: DailyExpense[] = [
  {
    id: 'exp-101',
    date: new Date().toISOString().split('T')[0],
    category: 'FOOD_LIVING',
    description: 'Workshop lunch & snacks for team',
    amountIQD: 25000,
    recordedBy: 'admin@flowrepair.com',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'exp-102',
    date: new Date().toISOString().split('T')[0],
    category: 'GENERATOR_ELECTRICITY',
    description: 'Neighborhood private generator monthly share',
    amountIQD: 75000,
    recordedBy: 'admin@flowrepair.com',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'exp-103',
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    category: 'TEA_HOSPITALITY',
    description: 'Customer tea & water supplies',
    amountIQD: 10000,
    recordedBy: 'admin@flowrepair.com',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'exp-104',
    date: new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0],
    category: 'TOOLS_SUPPLIES',
    description: 'Flux paste, solder wire & BGA stencil tape',
    amountIQD: 35000,
    recordedBy: 'admin@flowrepair.com',
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  }
];

export const getExpenses = (): DailyExpense[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_EXPENSES));
    return INITIAL_EXPENSES;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    console.error('Failed to parse expenses:', e);
    return INITIAL_EXPENSES;
  }
};

export const saveExpenses = (expenses: DailyExpense[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
};

export const addExpense = (expense: Omit<DailyExpense, 'id' | 'createdAt'>): DailyExpense => {
  const expenses = getExpenses();
  const newExpense: DailyExpense = {
    ...expense,
    id: `exp-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    createdAt: new Date().toISOString()
  };
  const updated = [newExpense, ...expenses];
  saveExpenses(updated);
  return newExpense;
};

export const deleteExpense = (id: string): DailyExpense[] => {
  const expenses = getExpenses();
  const updated = expenses.filter(e => e.id !== id);
  saveExpenses(updated);
  return updated;
};
