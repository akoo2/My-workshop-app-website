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
        if (msg.includes('internal-error')) {
          setError('Google Login failed. If you are viewing this in an iframe simulator, please "Open App in New Tab" to authenticate.');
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
          <p className="text-slate-400 text-sm mt-2 z-10">StockMaster Security Gateway</p>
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
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                    <path d="M1 1h22v22H1z" fill="none" />
                  </svg>
                  Access with Google SSO
                </>
              )}
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-700">
            <p className="text-xs text-slate-500 text-center mb-3">
              Only authorized Google Accounts may access the Live Database.
            </p>
          </div>
        </div>

        {/* Footer info */}
        <div className="text-center pb-6 text-slate-500 text-xs font-mono space-y-1 opacity-70">
          <p>PROTECTED BY AI-STUDIO SECURITY PROTOCOLS</p>
          <p>UNAUTHORIZED ACCESS WILL BE LOGGED</p>
        </div>
      </div>
    </div>
  );
};