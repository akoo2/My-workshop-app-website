import { SecurityEvent } from "../types";
import { collection, doc, setDoc, getDocs } from 'firebase/firestore';
import { db } from './firebase';

// --- ENCRYPTION AT REST (Obfuscation Layer) ---
const SALT = "STOCKMASTER_SECURE_";
const LOGS_KEY = "stockmaster_security_logs";
const BLOCKED_IPS_KEY = "stockmaster_blocked_ips";
const LOCKDOWN_KEY = "stockmaster_global_lockdown";
const CLIENT_IP_KEY = "stockmaster_client_ip";

// --- CLIENT IP SIMULATION ---
// Assigns a static IP to this browser session to simulate a real client
export const getClientIp = (): string => {
  let ip = sessionStorage.getItem(CLIENT_IP_KEY);
  if (!ip) {
    ip = `192.168.1.${Math.floor(Math.random() * 200) + 50}`;
    sessionStorage.setItem(CLIENT_IP_KEY, ip);
  }
  return ip;
};

export const encryptData = (data: any): string => {
  try {
    const json = JSON.stringify(data);
    return btoa(unescape(encodeURIComponent(SALT + json)));
  } catch (e) {
    console.error("Encryption failed", e);
    return "";
  }
};

export const decryptData = <T>(ciphertext: string | null): T | null => {
  if (!ciphertext) return null;
  try {
    const decoded = decodeURIComponent(escape(atob(ciphertext)));
    if (!decoded.startsWith(SALT)) {
      throw new Error("Data Integrity Breach: Salt mismatch");
    }
    const json = decoded.replace(SALT, "");
    return JSON.parse(json);
  } catch (e) {
    console.error("Decryption failed - Data may be tampered", e);
    return null;
  }
};

// --- ACCESS CONTROL (Lockdown & IP Blocking) ---

export const getGlobalLockdown = (): boolean => {
  return localStorage.getItem(LOCKDOWN_KEY) === 'true';
};

export const setGlobalLockdown = (enabled: boolean) => {
  localStorage.setItem(LOCKDOWN_KEY, String(enabled));
  if (enabled) {
    logSecurityEvent('SYSTEM_LOCKOUT', 'GLOBAL LOCKDOWN INITIATED. All gateways closed.');
  } else {
    logSecurityEvent('SYSTEM_LOCKOUT', 'Global lockdown lifted. Gateways open.');
  }
};

export const getBlockedIps = (): string[] => {
  const stored = localStorage.getItem(BLOCKED_IPS_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const blockIp = (ip: string) => {
  const current = getBlockedIps();
  if (!current.includes(ip)) {
    const updated = [...current, ip];
    localStorage.setItem(BLOCKED_IPS_KEY, JSON.stringify(updated));
    logSecurityEvent('SYSTEM_LOCKOUT', `IP Address ${ip} has been blacklisted.`);
  }
};

export const unblockIp = (ip: string) => {
  const current = getBlockedIps();
  const updated = current.filter(i => i !== ip);
  localStorage.setItem(BLOCKED_IPS_KEY, JSON.stringify(updated));
  logSecurityEvent('SYSTEM_LOCKOUT', `IP Address ${ip} removed from blacklist.`);
};

export const checkAccessControl = (ip: string): { allowed: boolean; reason?: string } => {
  // 1. Check Global Lockdown
  if (getGlobalLockdown()) {
    return { allowed: false, reason: "GATEWAY_CLOSED: Global Lockdown Active" };
  }

  // 2. Check IP Blocklist
  const blockedIps = getBlockedIps();
  if (blockedIps.includes(ip)) {
    return { allowed: false, reason: "CONNECTION_REFUSED: IP Blacklisted" };
  }

  return { allowed: true };
};

// --- INPUT SANITIZATION (The Firewall) ---
export const sanitizeInput = (input: string): string => {
  if (typeof input !== 'string') return input;
  
  let clean = input.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, "");
  
  clean = clean
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");

  const sqlBlacklist = [
    /(\%27)|(\')|(\-\-)|(\%23)|(#)/i, 
    /((\%3D)|(=))[^\n]*((\%27)|(\')|(\-\-)|(\%3B)|(;))/i,
    /\w*((\%27)|(\'))(\s|\+)+(OR|AND)(\s|\+)+/i,
    /DROP TABLE/i,
    /SELECT \* FROM/i
  ];

  // DLP (Data Loss Prevention) - Mocking PII filtering
  const dlpBlacklist = [
    /\b(?:\d[ -]*?){13,16}\b/, // Credit Card
    /\b\d{3}-\d{2}-\d{4}\b/    // Social Security Number
  ];

  sqlBlacklist.forEach(pattern => {
    if (pattern.test(clean)) {
      const clientIp = getClientIp();
      logSecurityEvent('UNAUTHORIZED_ACCESS', `SQL Injection pattern detected from ${clientIp}: ${pattern}`);
      console.warn("Security Alert: SQL Injection pattern detected and neutralized.");
      clean = clean.replace(pattern, "[REDACTED_SQL]");
    }
  });

  dlpBlacklist.forEach(pattern => {
    if (pattern.test(clean)) {
      logSecurityEvent('UNAUTHORIZED_ACCESS', `DLP Trigger: Sensitive PII (Credit Card / SSN) blocked from input.`);
      clean = clean.replace(pattern, "[REDACTED_PII]");
    }
  });

  return clean;
};

export const sanitizeObject = <T>(obj: T): T => {
  if (typeof obj === 'string') return sanitizeInput(obj) as any;
  if (typeof obj === 'object' && obj !== null) {
    const newObj: any = Array.isArray(obj) ? [] : {};
    for (const key in obj) {
      newObj[key] = sanitizeObject((obj as any)[key]);
    }
    return newObj;
  }
  return obj;
};

// --- RATE LIMITING (Brute Force Protection) ---
const ATTEMPTS_MAP = new Map<string, { count: number, lockUntil: number }>();

export const checkRateLimit = (key: string): { allowed: boolean, remainingTime: number } => {
  const now = Date.now();
  const record = ATTEMPTS_MAP.get(key);

  if (!record) return { allowed: true, remainingTime: 0 };

  if (record.lockUntil > now) {
    return { allowed: false, remainingTime: Math.ceil((record.lockUntil - now) / 1000) };
  }

  if (record.lockUntil !== 0 && record.lockUntil <= now) {
    ATTEMPTS_MAP.delete(key);
  }

  return { allowed: true, remainingTime: 0 };
};

export const getFailedAttempts = (key: string): number => {
  const record = ATTEMPTS_MAP.get(key);
  return record ? record.count : 0;
};

export const registerFailedAttempt = (key: string) => {
  const now = Date.now();
  const record = ATTEMPTS_MAP.get(key) || { count: 0, lockUntil: 0 };
  
  record.count += 1;

  if (record.count >= 5) {
    record.lockUntil = now + (5 * 60 * 1000); // 5 minutes lock
  } else if (record.count >= 3) {
    record.lockUntil = now + (30 * 1000); // 30 seconds lock
  }

  ATTEMPTS_MAP.set(key, record);
  return record.count;
};

export const resetAttempts = (key: string) => {
  ATTEMPTS_MAP.delete(key);
};

export const getTotalActiveLocks = (): number => {
  let count = 0;
  const now = Date.now();
  ATTEMPTS_MAP.forEach((val) => {
    if (val.lockUntil > now) count++;
  });
  return count;
};

// --- AUDIT LOGGING ---
export const logSecurityEvent = async (type: SecurityEvent['type'], details: string, technician?: string) => {
  let activeTech = technician || 'System';
  if (!technician) {
    try {
      const sessionData = sessionStorage.getItem('stockmaster_session');
      if (sessionData) {
        const userObj = JSON.parse(sessionData);
        if (userObj && userObj.username) {
          activeTech = `${userObj.name || 'User'} (${userObj.username})`;
        }
      }
    } catch (err) {
      console.error("Failed to parse session user for log", err);
    }
  }

  const event: SecurityEvent = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    type,
    details,
    ip: getClientIp(), // Use consistent session IP
    technician: activeTech
  };
  
  try {
    // 1. Save locally
    const data = localStorage.getItem(LOGS_KEY);
    const logs = data ? JSON.parse(data) : [];
    logs.push(event);
    localStorage.setItem(LOGS_KEY, JSON.stringify(logs));

    // 2. Save to Firestore
    try {
      await setDoc(doc(db, 'security_logs', event.id), event);
    } catch (fsErr) {
      console.warn("Firestore logging failed, falling back to local only", fsErr);
    }

    console.log(
      `%c[SECURITY AUDIT] ${event.type}`, 
      'background: #ef4444; color: #fff; padding: 2px 5px; border-radius: 3px; font-weight: bold;',
      event.details
    );
  } catch (error) {
    console.error("Failed to log security event", error);
  }
};

export const getSecurityLogs = async (): Promise<SecurityEvent[]> => {
  try {
    // Try to load from Firestore first
    try {
      const querySnapshot = await getDocs(collection(db, 'security_logs'));
      const records: SecurityEvent[] = [];
      querySnapshot.forEach((docSnap) => {
        records.push(docSnap.data() as SecurityEvent);
      });
      if (records.length > 0) {
        return records.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 100);
      }
    } catch (fsErr) {
      console.warn("Could not retrieve security logs from Firestore, using local logs", fsErr);
    }

    // Fallback to local storage logs
    const data = localStorage.getItem(LOGS_KEY);
    const logs: SecurityEvent[] = data ? JSON.parse(data) : [];
    return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 100);
  } catch (error) {
    console.error("Failed to get security logs", error);
    return [];
  }
};

// --- MOCK TRAFFIC STATS ---
export const getTrafficStats = () => {
  const data = [];
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 60 * 1000);
    data.push({
      time: time.getHours() + ':00',
      requests: Math.floor(Math.random() * 50) + 20,
      threats: Math.floor(Math.random() * 5)
    });
  }
  return data;
};

// --- SECURITY GUARDRAIL (TECHNICIAN SUSPICIOUS ACTIVITY TRACKING) ---
export interface GuardrailWarning {
  message: string;
  action: string;
  level: 'WARNING' | 'CRITICAL';
  timestamp: string;
}

let activeWarning: GuardrailWarning | null = null;
const warningListeners = new Set<(warning: GuardrailWarning | null) => void>();

export const getActiveWarning = () => activeWarning;

export const subscribeToWarnings = (listener: (warning: GuardrailWarning | null) => void) => {
  warningListeners.add(listener);
  listener(activeWarning);
  return () => {
    warningListeners.delete(listener);
  };
};

export const clearActiveWarning = () => {
  activeWarning = null;
  warningListeners.forEach(listener => listener(null));
};

export const triggerGuardrailWarning = (action: string, message: string, level: 'WARNING' | 'CRITICAL' = 'WARNING') => {
  activeWarning = {
    message,
    action,
    level,
    timestamp: new Date().toISOString()
  };
  
  logSecurityEvent('UNAUTHORIZED_ACCESS', `GUARDRAIL EVENT [${level}]: Action: ${action}. ${message}`);
  
  warningListeners.forEach(listener => listener(activeWarning));
};

export const evaluateTechnicianAction = (actionType: string, payload: any): boolean => {
  let userRole = 'GUEST';
  let username = 'Unknown';
  try {
    const secureStored = sessionStorage.getItem('stockmaster_session_secure');
    if (secureStored) {
      const decrypted = decryptData<any>(secureStored);
      if (decrypted) {
        userRole = decrypted.role;
        username = decrypted.username;
      }
    }
  } catch (e) {}

  // 1. Role-based check on sensitive deletions
  if (userRole === 'TECHNICIAN') {
    if (actionType.startsWith('DELETE_')) {
      triggerGuardrailWarning(
        actionType, 
        `Warning: Unauthorized Delete Attempted. Tech (${username}) tried to delete record: ${JSON.stringify(payload)}. This critical activity is flagged.`,
        'CRITICAL'
      );
      return false; // Blocks deletion
    }

    if (actionType === 'UPDATE_FINANCES' || actionType === 'MUTATE_USER') {
      triggerGuardrailWarning(
        actionType, 
        `Critical: Unauthorized system setting modifications attempted. Tech (${username}) tried to alter financials or users list.`,
        'CRITICAL'
      );
      return false; // Blocks operation
    }
    
    // Check extreme inputs:
    if (actionType === 'INVENTORY_MUTATION') {
      const qty = Number(payload?.quantity);
      const price = Number(payload?.price);
      const cost = Number(payload?.costPrice);
      if (qty < 0 || qty > 1000) {
        triggerGuardrailWarning(
          actionType, 
          `Suspicious Quantity: Tech (${username}) entered unusual bulk count (${qty} units) in stock list. Highly unusual for local workspace.`,
          'WARNING'
        );
      }
      if (price > 10000000 || cost > 10000000) {
        triggerGuardrailWarning(
          actionType,
          `High Valuation Warning: Tech (${username}) added part valuation exceeding 10M IQD (${price.toLocaleString()} IQD). Checked for potential data entry errors.`,
          'WARNING'
        );
      }
    }

    if (actionType === 'REPAIR_MUTATION') {
      const price = Number(payload?.price);
      const cost = Number(payload?.partCost);
      if (price > 15000000 || price < 0) {
        triggerGuardrailWarning(
          actionType,
          `Price Spike Detected: Tech (${username}) registered high-ticket customer repair charge of ${price.toLocaleString()} IQD. Action logged.`,
          'WARNING'
        );
      }
      if (cost > price && price > 0) {
        triggerGuardrailWarning(
          actionType,
          `Unprofitable Service: Tech (${username}) entered service part cost (${cost.toLocaleString()} IQD) higher than customer price (${price.toLocaleString()} IQD) causing negative margins.`,
          'WARNING'
        );
      }
    }
    
    if (actionType === 'DEBT_MUTATION') {
      const amount = Number(payload?.totalAmount);
      const remaining = Number(payload?.remainingAmount);
      if (amount > 10000000 || remaining > amount) {
        triggerGuardrailWarning(
          actionType,
          `Significant Debt Change: Tech (${username}) altered high value ledger accounts of amount ${amount.toLocaleString()} IQD. Guardrail active.`,
          'WARNING'
        );
      }
    }
  }

  // 2. High frequency mutation tracker (Anti-Automation / Scripting check):
  try {
    const key = `rate_limit_mutations_${username}`;
    const now = Date.now();
    const stored = sessionStorage.getItem(key);
    let history: number[] = stored ? JSON.parse(stored) : [];
    
    // Keep only last 10 seconds of clicks
    history = history.filter(t => now - t < 10000);
    history.push(now);
    sessionStorage.setItem(key, JSON.stringify(history));
    
    if (history.length > 5) {
      triggerGuardrailWarning(
        'HIGH_FREQUENCY_MUTATIONS',
        `High Rate Action Triggered: 6+ rapid write operations detected in 10 seconds. Flagged as high-risk bot scripting or scraping.`,
        'CRITICAL'
      );
    }
  } catch (e) {}

  return true;
};