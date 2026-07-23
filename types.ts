export enum PartCategory {
  MAINBOARD = 'Mainboard',
  POWER_SUPPLY = 'Power Supply',
  T_CON_BOARD = 'T-Con Board',
  SCREEN_PANEL = 'Screen Panel',
  SCREEN_COF = 'Screen COF',
  LED_STRIP = 'LED Strip',
  REMOTE = 'Remote',
  STAND = 'Stand',
  SPEAKER = 'Speaker',
  CABLE = 'Cable',
  OTHER = 'Other'
}

export enum StockStatus {
  IN_STOCK = 'In Stock',
  LOW_STOCK = 'Low Stock',
  OUT_OF_STOCK = 'Out of Stock'
}

export interface InventoryItem {
  id: string;
  name: string; // e.g., "Mainboard for Samsung TU8000"
  brand: string; // e.g., "Samsung", "LG", "Sony"
  modelCompatibility: string; // e.g., "UE55TU8000"
  category: PartCategory;
  quantity: number;
  minStockLevel: number; // Threshold for low stock warning
  location: string; // e.g., "Shelf A-12"
  price: number; // Retail price to customer
  costPrice?: number; // Cost paid by shop to supplier
  currency?: 'IQD' | 'USD'; // Part pricing currency
  sku?: string; // Stock Keeping Unit / Part Number
  supplier?: string; // Supplier name / vendor
  lastUpdated: string; // ISO Date string
}

export interface RepairRecord {
  id: string;
  customerName: string;
  customerPhone: string;
  deviceModel: string;
  serialNumber: string;
  repairType: string;
  cause: string; // e.g. "Short circuit", "Broken Screen"
  price: number; // Total charged price
  status: 'Pending' | 'Pending Acceptance' | 'In Progress' | 'Waiting for Parts' | 'Completed' | 'Picked Up' | 'Unrepairable';
  dateReceived: string;
  dateCompleted?: string;
  technicianNotes?: string;
  partCost?: number;
  laborPrice?: number; // Service charge/labor fee portion
  assignedTechnician?: string; // Whitelisted user email
  assignedTechnicianName?: string; // Whitelisted user display name
  usedPartId?: string; // ID of inventory item linked
  usedPartQuantity?: number; // Quantity of inventory item used (default 1)
  paymentMethod?: 'Cash' | 'Card' | 'Bank Transfer' | 'Unpaid';
}

export interface DailyExpense {
  id: string;
  date: string; // YYYY-MM-DD or ISO string
  category: 'FOOD_LIVING' | 'WORKSHOP_RENT' | 'GENERATOR_ELECTRICITY' | 'TOOLS_SUPPLIES' | 'TEA_HOSPITALITY' | 'TRANSPORT' | 'OTHER';
  description: string;
  amountIQD: number;
  recordedBy?: string; // technician/user email
  createdAt: string;
}

export interface ChartData {
  name: string;
  value: number;
}

export type ViewState = 'DASHBOARD' | 'INVENTORY' | 'REPAIRS' | 'SECURITY_PANEL' | 'USER_MANAGEMENT' | 'FINANCE' | 'WORKBENCH' | 'DEBT_TRACKER' | 'BACKUP';

export type UserRole = 'OWNER' | 'ADMIN' | 'MANAGER' | 'TECHNICIAN';

export interface User {
  username: string; // The email will be the username
  name: string;
  role: UserRole;
  badgeId: string;
}

export interface AllowedUser {
  email: string;
  role: UserRole;
  name: string;
  createdAt: string;
  addedBy: string;
}

export interface SecurityEvent {
  id: string;
  timestamp: string;
  type: 'LOGIN_FAIL' | 'LOGIN_SUCCESS' | 'DATA_ACCESS' | 'SYSTEM_LOCKOUT' | 'UNAUTHORIZED_ACCESS' | 'REPAIR_MUTATION' | 'INVENTORY_MUTATION' | 'DEBT_MUTATION';
  details: string;
  ip: string; // Mock IP
  technician?: string; // Active technician details
}

export interface DebtPayment {
  id: string;
  date: string;
  amount: number;
  note?: string;
  recordedBy: string; // user email
}

export interface Debt {
  id: string;
  customerName: string;
  customerPhone: string;
  totalAmount: number;
  remainingAmount: number;
  description: string;
  linkedRepairId?: string; // ID of the repair if linked
  dueDate?: string;
  createdAt: string;
  status: 'UNPAID' | 'PARTIALLY_PAID' | 'PAID';
  payments: DebtPayment[];
  createdBy: string; // user email
}