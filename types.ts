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
  price: number;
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
  price: number;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Picked Up' | 'Unrepairable';
  dateReceived: string;
  dateCompleted?: string;
  technicianNotes?: string;
}

export interface ChartData {
  name: string;
  value: number;
}

export type ViewState = 'DASHBOARD' | 'INVENTORY' | 'REPAIRS' | 'AI_ASSISTANT' | 'SECURITY_PANEL' | 'USER_MANAGEMENT';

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
  type: 'LOGIN_FAIL' | 'LOGIN_SUCCESS' | 'DATA_ACCESS' | 'SYSTEM_LOCKOUT' | 'UNAUTHORIZED_ACCESS';
  details: string;
  ip: string; // Mock IP
}