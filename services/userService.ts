import { AllowedUser } from '../types';

export const COLLECTION_NAME = 'users';
const STORAGE_KEY = 'stockmaster_users';

const getStoredUsers = (): AllowedUser[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

const saveUsers = (users: AllowedUser[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
};

export const getUsers = async (): Promise<AllowedUser[]> => {
  return getStoredUsers();
};

export const addUser = async (user: AllowedUser): Promise<void> => {
  const users = getStoredUsers();
  users.push(user);
  saveUsers(users);
};

export const updateUser = async (user: AllowedUser): Promise<void> => {
  const users = getStoredUsers();
  const index = users.findIndex(u => u.email === user.email);
  if (index !== -1) {
    users[index] = user;
    saveUsers(users);
  }
};

export const deleteUser = async (email: string): Promise<void> => {
  const users = getStoredUsers();
  const filtered = users.filter(u => u.email !== email);
  saveUsers(filtered);
};

export const getUserRole = async (email: string): Promise<string | null> => {
   if (email === 'akoo.sart@gmail.com') return 'OWNER';
   const users = getStoredUsers();
   const user = users.find(u => u.email === email);
   if (user) {
     return user.role;
   }
   return null;
}
