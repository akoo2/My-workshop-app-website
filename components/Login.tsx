import React, { useState } from 'react';
import { ShieldCheck, Loader2, AlertCircle, Ban, XOctagon } from 'lucide-react';
import { loginWithGoogle } from '../services/authService';
import { User as UserType } from '../types';

interface LoginProps {
  onLogin: (user: UserType) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Specific error states for visual changes
  const [isBanned, setIsBanned] = useState(false);
  const [isGlobalLockdown, setIsGlobalLockdown] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    setIsBanned(false);
    setIsGlobalLockdown(false);

    try {
      const user = await loginWithGoogle();
      if (user) {
        setError(''); // Clear errors
        onLogin(user);
      } else {
        setError('Google login was cancelled or failed.');
      }
    } catch (err: any) {
      const msg = err.message || '';
      if (msg.includes("GATEWAY_CLOSED")) {
        setIsGlobalLockdown(true);
        setError("SYSTEM LOCKDOWN: All gateways are currently closed by administration.");
      } else if (msg.includes("CONNECTION_REFUSED")) {
        setIsBanned(true);
        setError("ACCESS DENIED: Your IP address has been blacklisted.");
      } else {
        setError(msg || 'System error. Contact administrator.');
        if (msg.includes('internal-error') || msg.includes('popup-blocked')) {
          setError('Google Login popup was blocked or failed. If you are viewing this in an iframe preview, please click "Open App in New Tab" at top right to authenticate.');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-800 rounded-2xl shadow-2xl border border-slate-700 overflow-hidden relative">
        
        {/* Visual "Global Lockdown" Overlay */}
        {isGlobalLockdown && (
          <div className="absolute inset-0 bg-rose-950/95 z-50 flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-300">
             <div className="w-24 h-24 bg-rose-500/20 rounded-full flex items-center justify-center mb-6 animate-pulse border-2 border-rose-500">
                <XOctagon className="w-12 h-12 text-rose-500" />
             </div>
             <h2 className="text-2xl font-bold text-white mb-2 tracking-widest uppercase">Lockdown Active</h2>
             <p className="text-rose-200 text-sm mb-6 max-w-xs">{error}</p>
             <div className="px-4 py-2 bg-rose-900/50 border border-rose-500/30 text-rose-300 text-xs rounded-lg font-mono">
                CODE: DEFCON-1
             </div>
          </div>
        )}

        {/* Visual "IP Banned" Overlay */}
        {isBanned && (
          <div className="absolute inset-0 bg-slate-950/95 z-50 flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-300">
             <div className="w-24 h-24 bg-red-600/20 rounded-full flex items-center justify-center mb-6 border border-red-600/50">
                <Ban className="w-12 h-12 text-red-500" />
             </div>
             <h2 className="text-xl font-bold text-white mb-2">Connection Refused</h2>
             <p className="text-slate-400 text-sm mb-6">{error}</p>
             <p className="text-xs text-slate-600 font-mono">ERR_IP_BLACKLISTED</p>
          </div>
        )}

        {/* Security Header */}
        <div className="bg-slate-900 p-6 border-b border-slate-700 flex flex-col items-center text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500"></div>
          <div className="w-16 h-16 bg-indigo-500/10 rounded-full flex items-center justify-center mb-4 border border-indigo-500/20 z-10">
            <ShieldCheck className="w-8 h-8 text-indigo-500" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight z-10">Restricted Access</h1>
          <p className="text-slate-400 text-sm mt-2 z-10">FlowRepairTv Security Gateway</p>
          <div className="mt-4 flex items-center gap-2 px-3 py-1 bg-emerald-500/10 rounded-full border border-emerald-500/20 z-10">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-xs font-mono text-emerald-400 uppercase">Encryption: AES-256</span>
          </div>
        </div>

        {/* Login Area */}
        <div className="p-8">
          <div className="space-y-6">
            {error && !isBanned && !isGlobalLockdown && (
              <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-3 flex items-center gap-3 text-rose-400 text-sm animate-pulse">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <button 
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full bg-white hover:bg-slate-100 text-slate-900 font-medium py-3 px-4 outline-none rounded-lg transition-all transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 font-semibold shadow border border-slate-200"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Verifying Identity...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5 text-indigo-500" />
                  Sign in with Google
                </>
              )}
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-700">
            <p className="text-xs text-slate-500 text-center mb-3">
              Only authorized personnel may access the System.
            </p>
          </div>
        </div>

        <div className="text-center pb-6 text-slate-500 text-xs flex flex-col items-center gap-1 opacity-70">
          <p>Protected by FlowRepairTv Security Framework</p>
        </div>
      </div>
    </div>
  );
};