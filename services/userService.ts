import { collection, doc, getDoc, setDoc, getDocs, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';
import { AllowedUser } from '../types';

export const COLLECTION_NAME = 'users';

let cachedUsers: AllowedUser[] | null = null;
let lastUsersFetch = 0;
const CACHE_TTL_MS = 60000; // 1 minute memory cache

export const getUsers = async (forceRefresh = false): Promise<AllowedUser[]> => {
  if (!forceRefresh && cachedUsers && (Date.now() - lastUsersFetch < CACHE_TTL_MS)) {
    return cachedUsers;
  }

  try {
    const querySnapshot = await getDocs(collection(db, COLLECTION_NAME));
    const users: AllowedUser[] = [];
    querySnapshot.forEach((docSnap) => {
      users.push(docSnap.data() as AllowedUser);
    });
    
    // Ensure owner is always present
    if (!users.some(u => u.email.toLowerCase() === 'akoo.sart@gmail.com')) {
      const ownerUser: AllowedUser = {
        email: 'akoo.sart@gmail.com',
        role: 'OWNER',
        name: 'Owner',
        createdAt: new Date().toISOString(),
        addedBy: 'SYSTEM'
      };
      users.push(ownerUser);
      // Auto-seed owner in Firestore if we can (do not await to avoid blocking)
      setDoc(doc(db, COLLECTION_NAME, 'akoo.sart@gmail.com'), ownerUser).catch((e) => {
        console.warn("Seeding owner into firestore failed initially, but fallback active:", e);
      });
    }

    cachedUsers = users;
    lastUsersFetch = Date.now();
    return users;
  } catch (error) {
    console.error("Error getting users from Firestore:", error);
    if (cachedUsers) return cachedUsers;
    
    // Fallback if firestore rules or offline
    return [
      {
        email: 'akoo.sart@gmail.com',
        role: 'OWNER',
        name: 'Owner',
        createdAt: new Date().toISOString(),
        addedBy: 'SYSTEM'
      }
    ];
  }
};

export const addUser = async (user: AllowedUser): Promise<void> => {
  cachedUsers = null; // Invalidate cache
  await setDoc(doc(db, COLLECTION_NAME, user.email.toLowerCase()), {
    ...user,
    email: user.email.toLowerCase()
  });
};

export const updateUser = async (user: AllowedUser): Promise<void> => {
  cachedUsers = null; // Invalidate cache
  await setDoc(doc(db, COLLECTION_NAME, user.email.toLowerCase()), {
    ...user,
    email: user.email.toLowerCase()
  }, { merge: true });
};

export const deleteUser = async (email: string): Promise<void> => {
  cachedUsers = null; // Invalidate cache
  await deleteDoc(doc(db, COLLECTION_NAME, email.toLowerCase()));
};

export const getUserRole = async (email: string): Promise<string | null> => {
  const normalizedEmail = email.toLowerCase();
  if (normalizedEmail === 'akoo.sart@gmail.com') return 'OWNER';
  
  if (cachedUsers) {
    const found = cachedUsers.find(u => u.email.toLowerCase() === normalizedEmail);
    if (found) return found.role;
  }

  try {
    const docRef = doc(db, COLLECTION_NAME, normalizedEmail);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data() as AllowedUser;
      return data.role;
    }
  } catch (error) {
    console.error("Error getting user role from Firestore:", error);
  }
  return null;
};

