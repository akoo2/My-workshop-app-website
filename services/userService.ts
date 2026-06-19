import { db } from '../firebase-client';
import { collection, doc, setDoc, getDoc, getDocs, deleteDoc } from 'firebase/firestore';
import { AllowedUser } from '../types';
import { handleFirestoreError, OperationType } from '../firebase-error-handler';

export const COLLECTION_NAME = 'users';

export const getUsers = async (): Promise<AllowedUser[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, COLLECTION_NAME));
    const users: AllowedUser[] = [];
    querySnapshot.forEach((doc) => {
      users.push(doc.data() as AllowedUser);
    });
    return users;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, COLLECTION_NAME);
    return [];
  }
};

export const addUser = async (user: AllowedUser): Promise<void> => {
  try {
    await setDoc(doc(db, COLLECTION_NAME, user.email), user);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, COLLECTION_NAME);
  }
};

export const updateUser = async (user: AllowedUser): Promise<void> => {
  try {
    await setDoc(doc(db, COLLECTION_NAME, user.email), user);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION_NAME}/${user.email}`);
  }
};

export const deleteUser = async (email: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, email));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTION_NAME}/${email}`);
  }
};

export const getUserRole = async (email: string): Promise<string | null> => {
   if (email === 'akoo.sart@gmail.com') return 'OWNER';
   try {
     const userDoc = await getDoc(doc(db, COLLECTION_NAME, email));
     if (userDoc.exists()) {
       return userDoc.data().role;
     }
     return null;
   } catch (error) {
     return null;
   }
}
