import React, { useState, useEffect } from 'react';
import { AllowedUser, User } from '../types';
import { getUsers, addUser, deleteUser } from '../services/userService';
import { Trash2, UserPlus, Shield, Loader2 } from 'lucide-react';
import { onSnapshot, collection } from 'firebase/firestore';
import { db } from '../services/firebase';

interface UserManagementProps {
  currentUser: User;
}

export const UserManagement: React.FC<UserManagementProps> = ({ currentUser }) => {
  const [users, setUsers] = useState<AllowedUser[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'ADMIN' | 'MANAGER' | 'TECHNICIAN'>('TECHNICIAN');
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    // Pre-fill with cached users immediately for 0ms render
    getUsers().then((cached) => {
      if (cached && cached.length > 0) {
        setUsers(cached);
        setLoading(false);
      }
    }).catch(() => {});
    
    // Subscribe to real-time updates with automatic local-cache response first
    const unsubscribe = onSnapshot(
      collection(db, 'users'),
      (snapshot) => {
        const fetchedUsers: AllowedUser[] = [];
        snapshot.forEach((doc) => {
          fetchedUsers.push(doc.data() as AllowedUser);
        });

        // Ensure owner is present
        if (!fetchedUsers.some(u => u.email.toLowerCase() === 'akoo.sart@gmail.com')) {
          fetchedUsers.push({
            email: 'akoo.sart@gmail.com',
            role: 'OWNER',
            name: 'Owner',
            createdAt: new Date().toISOString(),
            addedBy: 'SYSTEM'
          });
        }
        
        setUsers(fetchedUsers);
        setLoading(false);
      },
      (error) => {
        console.warn("Real-time listener on users failed, falling back to one-time query:", error);
        // Fallback to manual fetch
        getUsers()
          .then((fetchedUsers) => {
            setUsers(fetchedUsers);
          })
          .catch((e) => console.error("Fallback fetch users failed", e))
          .finally(() => setLoading(false));
      }
    );

    return () => unsubscribe();
  }, []);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail || !newName) return;
    
    const emailLower = newEmail.toLowerCase().trim();
    if (!emailLower.endsWith('@gmail.com')) {
      alert("Security Constraint: Only Google Gmail (@gmail.com) email addresses can be whitelisted.");
      return;
    }
    
    setIsAdding(true);
    const newUser: AllowedUser = {
      email: emailLower,
      name: newName.trim(),
      role: newRole,
      createdAt: new Date().toISOString(),
      addedBy: currentUser.username
    };
    
    try {
      await addUser(newUser);
      setNewEmail('');
      setNewName('');
      setNewRole('TECHNICIAN');
    } catch (err) {
      console.error("Failed to add user:", err);
      alert("Failed to grant access. Please verify your permissions.");
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteUser = async (email: string) => {
    if (confirm(`Are you sure you want to remove access for ${email}?`)) {
      try {
        await deleteUser(email);
      } catch (err) {
        console.error("Failed to delete user:", err);
        alert("Failed to revoke access. Please verify your permissions.");
      }
    }
  };

  if (currentUser.role !== 'OWNER' && currentUser.role !== 'ADMIN') {
    return (
      <div className="p-8 flex flex-col items-center justify-center text-rose-400">
        <Shield className="w-16 h-16 mb-4 opacity-50" />
        <h2 className="text-xl font-bold">Access Denied</h2>
        <p>You do not have permission to view User Management.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-5 duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Access Management</h2>
          <p className="text-slate-400 mt-1">Manage personnel access and roles.</p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-700/50 rounded-xl overflow-hidden shadow-xl">
        <div className="p-6 border-b border-slate-700/50 bg-slate-800/50">
          <h3 className="text-lg font-mono text-indigo-400 mb-4 flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            Provision New User Access
          </h3>
          <form onSubmit={handleAddUser} className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-400 mb-1">Email Address</label>
              <input 
                type="email" 
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="tech@example.com"
                required
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-400 mb-1">Display Name</label>
              <input 
                type="text" 
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="John Doe"
                required
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Role</label>
              <select 
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as any)}
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              >
                {currentUser.role === 'OWNER' && <option value="ADMIN">Administrator</option>}
                <option value="MANAGER">Manager</option>
                <option value="TECHNICIAN">Technician</option>
              </select>
            </div>
            <button 
              type="submit" 
              disabled={isAdding}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-lg transition-colors flex items-center justify-center min-w-[120px]"
            >
              {isAdding ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Grant Access'}
            </button>
          </form>
        </div>
        
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 flex justify-center">
              <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-800/80 border-b border-slate-700/50 text-sm font-mono text-slate-400">
                  <th className="p-4 font-medium uppercase">Email / User</th>
                  <th className="p-4 font-medium uppercase">Role</th>
                  <th className="p-4 font-medium uppercase">Date Added</th>
                  <th className="p-4 font-medium uppercase">Added By</th>
                  <th className="p-4 text-right font-medium uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50 bg-slate-900">
                {/* Always show the owner */}
                <tr className="hover:bg-slate-800/50 transition-colors group">
                  <td className="p-4">
                    <div className="text-white text-lg font-medium">System Owner</div>
                    <div className="text-slate-400 text-base">akoo.sart@gmail.com</div>
                  </td>
                  <td className="p-4">
                    <span className="px-3 py-1.5 bg-amber-500/20 text-amber-400 text-sm rounded border border-amber-500/30">
                      OWNER
                    </span>
                  </td>
                  <td className="p-4 text-slate-400 text-sm">System Init</td>
                  <td className="p-4 text-slate-400 text-sm">-</td>
                  <td className="p-4 text-right">
                  </td>
                </tr>
                {users.filter((u) => u.email.toLowerCase() !== 'akoo.sart@gmail.com').map((u) => (
                  <tr key={u.email} className="hover:bg-slate-800/50 transition-colors group">
                    <td className="p-4">
                      <div className="text-white text-lg font-medium">{u.name}</div>
                      <div className="text-slate-400 text-base">{u.email}</div>
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1.5 text-sm rounded border ${
                        u.role === 'ADMIN' ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' :
                        u.role === 'MANAGER' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' :
                        'bg-slate-700 text-slate-300 border-slate-600'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 text-slate-400 text-base">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="p-4 text-slate-400 text-base">{u.addedBy}</td>
                    <td className="p-4 text-right">
                      {(currentUser.role === 'OWNER' || (currentUser.role === 'ADMIN' && u.role !== 'OWNER' && u.role !== 'ADMIN')) && (
                        <button 
                          onClick={() => handleDeleteUser(u.email)}
                          className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-colors"
                          title="Revoke Access"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
