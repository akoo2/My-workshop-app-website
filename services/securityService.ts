import { SecurityEvent } from "../types";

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
import { db } from '../firebase-client';
import { collection, doc, setDoc, getDocs, query, orderBy, limit } from 'firebase/firestore';

export const logSecurityEvent = async (type: SecurityEvent['type'], details: string) => {
  const event: SecurityEvent = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    type,
    details,
    ip: getClientIp() // Use consistent session IP
  };
  
  try {
    await setDoc(doc(db, 'securityEvents', event.id), event);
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
    const q = query(
      collection(db, 'securityEvents'),
      orderBy('timestamp', 'desc'),
      limit(100)
    );
    const querySnapshot = await getDocs(q);
    const logs: SecurityEvent[] = [];
    querySnapshot.forEach((doc) => {
      logs.push(doc.data() as SecurityEvent);
    });
    return logs;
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