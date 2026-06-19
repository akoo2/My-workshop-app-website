import { User, UserRole } from '../types';
import { logSecurityEvent, checkAccessControl, getClientIp } from './securityService';
import { getUserRole } from './userService';

export const loginWithGoogle = async (): Promise<User | null> => {
  const clientIp = getClientIp();

  // 1. Security Check: Access Control (Lockdown & IP Block)
  const access = checkAccessControl(clientIp);
  if (!access.allowed) {
    throw new Error(access.reason);
  }
  
  try {
    const email = 'akoo.sart@gmail.com'; // Simulate login for owner
    
    let roleStr = await getUserRole(email);
    if (!roleStr && email !== 'akoo.sart@gmail.com') {
      throw new Error(`UNAUTHORIZED: ${email} is not authorized to access this system. Contact the owner.`);
    }

    const role = (roleStr || 'OWNER') as UserRole;
    
    // Convert to our user format
    const user: User = {
      username: email,
      name: 'Owner',
      role: role,
      badgeId: 'OWNER123'
    };
    
    logSecurityEvent('LOGIN_SUCCESS', `User ${user.username} authenticated successfully with role ${role}.`);
    setSessionUser(user);
    return user;
  } catch (error: any) {
    logSecurityEvent('LOGIN_FAIL', `Failed login attempt: ${error.message}`);
    console.error("Login failed", error);
    throw error;
  }
};

export const subscribeToAuthChanges = (callback: (user: User | null) => void) => {
  const user = getSessionUser();
  callback(user);
  return () => {};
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
};
