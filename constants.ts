import { InventoryItem, PartCategory } from './types';

export const MOCK_INVENTORY: InventoryItem[] = [
  {
    id: '1',
    name: 'Mainboard BN94-15302E',
    brand: 'Samsung',
    modelCompatibility: 'UE50TU7100',
    category: PartCategory.MAINBOARD,
    quantity: 5,
    minStockLevel: 2,
    location: 'A-01',
    price: 85.00,
    lastUpdated: new Date().toISOString()
  },
  {
    id: '2',
    name: 'Power Supply Unit EAX64905301',
    brand: 'LG',
    modelCompatibility: '42LN5400',
    category: PartCategory.POWER_SUPPLY,
    quantity: 1,
    minStockLevel: 3,
    location: 'B-04',
    price: 45.00,
    lastUpdated: new Date().toISOString()
  },
  {
    id: '3',
    name: 'T-Con Board RUNTK5351TP',
    brand: 'Sony',
    modelCompatibility: 'KDL-50W800C',
    category: PartCategory.T_CON_BOARD,
    quantity: 12,
    minStockLevel: 5,
    location: 'C-02',
    price: 35.00,
    lastUpdated: new Date().toISOString()
  },
  {
    id: '4',
    name: 'OLED Panel Replacement',
    brand: 'LG',
    modelCompatibility: 'OLED55C9',
    category: PartCategory.SCREEN_PANEL,
    quantity: 0,
    minStockLevel: 1,
    location: 'Warehouse-Z',
    price: 800.00,
    lastUpdated: new Date().toISOString()
  },
  {
    id: '5',
    name: 'Backlight LED Strip Set',
    brand: 'Toshiba',
    modelCompatibility: '43LF621U19',
    category: PartCategory.LED_STRIP,
    quantity: 8,
    minStockLevel: 4,
    location: 'L-05',
    price: 25.00,
    lastUpdated: new Date().toISOString()
  },
  {
    id: '6',
    name: 'Main Board 750T001',
    brand: 'Toshiba',
    modelCompatibility: 'Fire TV Edition',
    category: PartCategory.MAINBOARD,
    quantity: 2,
    minStockLevel: 2,
    location: 'A-05',
    price: 55.00,
    lastUpdated: new Date().toISOString()
  },
  {
    id: '7',
    name: 'LED Backlight Array (12 strips)',
    brand: 'Samsung',
    modelCompatibility: 'UN65NU7100',
    category: PartCategory.LED_STRIP,
    quantity: 3,
    minStockLevel: 2,
    location: 'L-08',
    price: 45.00,
    lastUpdated: new Date().toISOString()
  },
  {
    id: '8',
    name: 'COF NT39567H-C5202A',
    brand: 'Samsung',
    modelCompatibility: 'Universal / Panel Specific',
    category: PartCategory.SCREEN_COF,
    quantity: 50,
    minStockLevel: 20,
    location: 'Drawer D-01',
    price: 4.50,
    lastUpdated: new Date().toISOString()
  }
];

export const BRANDS = [
  'Samsung', 
  'LG', 
  'Sony', 
  'Toshiba', 
  'Philips', 
  'Panasonic', 
  'Hisense', 
  'TCL', 
  'Vizio', 
  'Sharp', 
  'Insignia', 
  'JVC',
  'RCA',
  'Novatek', // Common COF manufacturer
  'BOE'      // Common Panel manufacturer
];