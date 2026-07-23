import { User, UserRole } from '../types';
import { logSecurityEvent, checkAccessControl, getClientIp, encryptData, decryptData } from './securityService';
import { getUserRole } from './userService';
import { auth, googleProvider } from './firebase';
import { signInWithPopup, signOut, onAuthStateChanged, GoogleAuthProvider } from 'firebase/auth';

let cachedAccessToken: string | null = null;

export const getAccessToken = (): string | null => {
  return cachedAccessToken;
};

export const setAccessTokenManual = (token: string | null) => {
  cachedAccessToken = token;
};

export const loginWithGoogle = async (): Promise<User | null> => {
  const clientIp = getClientIp();

  // 1. Security Check: Access Control (Lockdown & IP Block)
  const access = checkAccessControl(clientIp);
  if (!access.allowed) {
    throw new Error(access.reason);
  }
  
  try {
    // Invoke real Google Authentication Popup via Firebase SDK
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (credential?.accessToken) {
      cachedAccessToken = credential.accessToken;
    }
    const email = result.user.email;
    
    if (!email) {
      throw new Error("Google login completed but email could not be retrieved.");
    }

    const normalizedEmail = email.toLowerCase();
    
    // Check if the email is a Google Gmail address
    if (!normalizedEmail.endsWith('@gmail.com')) {
      await signOut(auth);
      throw new Error(`UNAUTHORIZED: Login restricted. Only @gmail.com Google accounts are allowed to access this system.`);
    }
    
    // Check against authorized whitelist
    let roleStr = await getUserRole(normalizedEmail);
    if (!roleStr && normalizedEmail !== 'akoo.sart@gmail.com') {
      // Force sign-out of unauthenticated sessions
      await signOut(auth);
      throw new Error(`UNAUTHORIZED: ${email} is not authorized to access this system. Contact the owner.`);
    }

    const role = (roleStr || 'OWNER') as UserRole;
    const name = result.user.displayName || 'Authorized User';
    
    const user: User = {
      username: normalizedEmail,
      name: name,
      role: role,
      badgeId: role === 'OWNER' ? 'OWNER123' : role === 'ADMIN' ? 'ADMIN505' : role === 'MANAGER' ? 'MGR202' : 'TECH808',
      ip: clientIp // Store initial session IP
    };
    
    logSecurityEvent('LOGIN_SUCCESS', `User ${user.username} authenticated successfully with role ${role}.`);
    setSessionUser(user);
    return user;
  } catch (error: any) {
    logSecurityEvent('LOGIN_FAIL', `Failed login attempt: ${error.message}`);
    console.error("Login failed", error);
    
    // Helpful reminder for iframe/preview restrictions and user actions
    if (error.code === 'auth/popup-closed-by-user') {
      throw new Error("Sign-in popup was closed before completing authentication. Please click 'Sign in with Google' to try again.");
    }
    if (error.code === 'auth/cancelled-popup-request') {
      throw new Error("Login attempt was cancelled. Please try again.");
    }
    if (error.code === 'auth/popup-blocked' || error.code === 'auth/internal-error') {
      throw new Error("Google Sign-In Popup was blocked or failed. Please click 'Open App in New Tab' at the top right to login successfully.");
    }
    throw error;
  }
};

export const subscribeToAuthChanges = (callback: (user: User | null) => void) => {
  // Listen to both sessionStorage and real firebase auth state changes
  const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      cachedAccessToken = null;
    }
    if (firebaseUser && firebaseUser.email) {
      const email = firebaseUser.email.toLowerCase();
      if (!email.endsWith('@gmail.com')) {
        await signOut(auth);
        callback(null);
        return;
      }
      const roleStr = await getUserRole(email);
      if (roleStr || email === 'akoo.sart@gmail.com') {
        const role = (roleStr || 'OWNER') as UserRole;
        const user: User = {
          username: email,
          name: firebaseUser.displayName || 'Authorized User',
          role: role,
          badgeId: role === 'OWNER' ? 'OWNER123' : role === 'ADMIN' ? 'ADMIN505' : role === 'MANAGER' ? 'MGR202' : 'TECH808',
          ip: getClientIp()
        };
        setSessionUser(user);
        callback(user);
        return;
      }
    }
    
    // Check session fallback
    const user = getSessionUser();
    callback(user);
  });

  return unsubscribe;
};

export const getSessionUser = (): User | null => {
  const secureStored = sessionStorage.getItem('stockmaster_session_secure');
  
  if (!secureStored) {
    // Check legacy plain session (migration fallback)
    const plain = sessionStorage.getItem('stockmaster_session');
    if (plain) {
      try {
        const user = JSON.parse(plain);
        user.ip = user.ip || getClientIp();
        setSessionUser(user);
        sessionStorage.removeItem('stockmaster_session');
        return user;
      } catch {
        return null;
      }
    }
    return null;
  }

  const decrypted = decryptData<User>(secureStored);
  if (!decrypted) {
    // Anti-tampering check failed! Salt mismatch or payload modified
    logSecurityEvent('UNAUTHORIZED_ACCESS', 'ANTI-TAMPERING FIREWALL: Active session token was corrupted, altered, or tampered with manually! Emergency lockout triggered.');
    sessionStorage.removeItem('stockmaster_session_secure');
    sessionStorage.removeItem('stockmaster_session');
    return null;
  }

  // IP Session Hijacking verification
  const currentIp = getClientIp();
  if (decrypted.ip && decrypted.ip !== currentIp) {
    logSecurityEvent('UNAUTHORIZED_ACCESS', `SESSION HIJACKING PREVENTED: Credential IP mismatch. Registered: ${decrypted.ip}, Requesting IP: ${currentIp}. Invalidating session.`);
    sessionStorage.removeItem('stockmaster_session_secure');
    sessionStorage.removeItem('stockmaster_session');
    return null;
  }

  return decrypted;
};

export const setSessionUser = (user: User) => {
  const currentIp = getClientIp();
  const sessionUser = { ...user, ip: user.ip || currentIp };
  const encrypted = encryptData(sessionUser);
  sessionStorage.setItem('stockmaster_session_secure', encrypted);
};

export const clearSession = async () => {
  const user = getSessionUser();
  if (user) {
    logSecurityEvent('SYSTEM_LOCKOUT', `User ${user.username} logged out.`);
  }
  sessionStorage.removeItem('stockmaster_session_secure');
  sessionStorage.removeItem('stockmaster_session');
  try {
    await signOut(auth);
  } catch (e) {
    console.warn("Error signing out from Firebase Auth:", e);
  }
};
