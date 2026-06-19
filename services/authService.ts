import { User, UserRole } from '../types';
import { logSecurityEvent, checkAccessControl, getClientIp } from './securityService';
import { auth, db } from '../firebase-client';
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged } from 'firebase/auth';
import { handleFirestoreError, OperationType } from '../firebase-error-handler';
import { getUserRole } from './userService';

export const loginWithGoogle = async (): Promise<User | null> => {
  const clientIp = getClientIp();

  // 1. Security Check: Access Control (Lockdown & IP Block)
  const access = checkAccessControl(clientIp);
  if (!access.allowed) {
    throw new Error(access.reason);
  }
  
  try {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const fbUser = result.user;
    
    if (!fbUser.email) {
      throw new Error("No email associated with this account.");
    }

    const email = fbUser.email;
    const roleStr = await getUserRole(email);

    if (!roleStr && email !== 'akoo.sart@gmail.com') {
      await signOut(auth);
      throw new Error(`UNAUTHORIZED: ${email} is not authorized to access this system. Contact the owner.`);
    }

    const role = (roleStr || 'OWNER') as UserRole;
    
    // Convert to our user format
    const user: User = {
      username: email,
      name: fbUser.displayName || 'Unknown User',
      role: role,
      badgeId: fbUser.uid.substring(0, 8).toUpperCase()
    };
    
    logSecurityEvent('LOGIN_SUCCESS', `User ${user.username} authenticated successfully with role ${role}.`);
    setSessionUser(user);
    return user;
  } catch (error: any) {
    logSecurityEvent('LOGIN_FAIL', `Failed Google login attempt: ${error.message}`);
    console.error("Google login failed", error);
    throw error;
  }
};

export const subscribeToAuthChanges = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, async (fbUser) => {
    if (fbUser && fbUser.email) {
      const email = fbUser.email;
      const roleStr = await getUserRole(email);
      
      if (!roleStr && email !== 'akoo.sart@gmail.com') {
        callback(null);
        return;
      }
      
      const role = (roleStr || 'OWNER') as UserRole;

      const user: User = {
        username: email,
        name: fbUser.displayName || 'Unknown User',
        role: role,
        badgeId: fbUser.uid.substring(0, 8).toUpperCase()
      };
      callback(user);
    } else {
      callback(null);
    }
  });
};

export const getSessionUser = (): User | null => {
  const stored = sessionStorage.getItem('stockmaster_session');
  return stored ? JSON.parse(stored) : null;
};

export const setSessionUser = (user: User) => {
  sessionStorage.setItem('stockmaster_session', JSON.stringify(user));
};

export const clearSession = async () => {
  const user = getSessionUser();
  if (user) {
    logSecurityEvent('SYSTEM_LOCKOUT', `User ${user.username} logged out.`);
  }
  sessionStorage.removeItem('stockmaster_session');
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Sign out error", error);
  }
};