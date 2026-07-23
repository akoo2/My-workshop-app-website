import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { getAccessToken } from '../services/authService';
import { 
  getBackupSettings, 
  saveBackupSettings, 
  performBackupToGoogleDrive, 
  BackupSettings 
} from '../services/backupService';
import { 
  Cloud, 
  CloudUpload, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  ShieldCheck, 
  FileJson,
  Calendar,
  Lock,
  ArrowRight
} from 'lucide-react';

interface BackupViewProps {
  currentUser: User;
}

export const BackupView: React.FC<BackupViewProps> = ({ currentUser }) => {
  const [settings, setSettings] = useState<BackupSettings>({ automatedEnabled: false });
  const [loading, setLoading] = useState(true);
  const [backingUp, setBackingUp] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    const fetched = await getBackupSettings();
    setSettings(fetched);
    setLoading(false);
  };

  const handleToggleAutomate = async (checked: boolean) => {
    const updated: BackupSettings = {
      ...settings,
      automatedEnabled: checked,
    };
    try {
      await saveBackupSettings(updated);
      setSettings(updated);
      setStatusMessage({
        type: 'success',
        text: checked 
          ? 'Automated backup enabled. The system will now back up to Google Drive automatically on database changes.'
          : 'Automated backup disabled.'
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: 'Failed to update backup settings.'
      });
    }
  };

  const handleBackupNow = async () => {
    const token = getAccessToken();
    if (!token) {
      setStatusMessage({
        type: 'error',
        text: 'Google authentication token is unavailable. Please log out and sign in with Google again to refresh permissions.'
      });
      return;
    }

    setBackingUp(true);
    setStatusMessage({ type: 'info', text: 'Executing backup, connecting to Google Drive...' });

    try {
      const result = await performBackupToGoogleDrive(token);
      if (result.success) {
        setStatusMessage({
          type: 'success',
          text: `Backup completed successfully! Saved to Google Drive file ID: ${result.fileId}`
        });
        await fetchSettings(); // refresh timestamps
      } else {
        setStatusMessage({
          type: 'error',
          text: `Backup failed: ${result.error || 'Unknown Google API error'}`
        });
      }
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: `Backup error: ${err.message || String(err)}`
      });
    } finally {
      setBackingUp(false);
    }
  };

  if (currentUser.role !== 'OWNER') {
    return (
      <div className="p-8 flex flex-col items-center justify-center text-rose-400">
        <AlertTriangle className="w-16 h-16 mb-4 opacity-50 animate-bounce" />
        <h2 className="text-xl font-bold">Access Denied</h2>
        <p className="text-slate-500 text-sm mt-1">Cloud Backup administration is restricted to the Owner account only.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in slide-in-from-bottom-5 duration-500">
      
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-700/50 rounded-2xl p-6 md:p-8 text-white relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
              <Cloud className="w-10 h-10 text-indigo-400 animate-pulse" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Google Drive Backup</h2>
              <p className="text-slate-400 text-sm mt-1">Automate ledgers and records replication to your secure cloud space.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 rounded-full border border-emerald-500/20">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-mono text-emerald-400 font-bold uppercase">Google OAuth Secure</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Toggle & Operations Control */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Automation Configuration Card */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Lock className="w-5 h-5 text-indigo-500" />
              Automated Backup Control
            </h3>
            
            <p className="text-slate-600 text-sm leading-relaxed mb-6">
              When enabled, the system automatically replicates the shop database state — including 
              <strong> Inventory parts, Repair tracking, and Debt logs</strong> — straight to your Google Drive 
              every time database changes occur during your session.
            </p>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-slate-800">Automate cloud synchronization</p>
                <p className="text-xs text-slate-500">Sync is active when the owner is online</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={settings.automatedEnabled} 
                  onChange={(e) => handleToggleAutomate(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
          </div>

          {/* On-Demand Backup Actions */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <CloudUpload className="w-5 h-5 text-slate-500" />
              On-Demand Replication
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed mb-6">
              Manually compile and push a secure snapshot of your entire workspace to Google Drive right now. 
              The backup is saved in your Drive as a highly transportable <code>StockMaster_Backup.json</code> ledger.
            </p>

            <div className="flex gap-3">
              <button
                onClick={handleBackupNow}
                disabled={backingUp}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl transition-all transform active:scale-[0.99] flex items-center justify-center gap-3 shadow-lg shadow-indigo-200"
              >
                {backingUp ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    Pushing Ledger...
                  </>
                ) : (
                  <>
                    <CloudUpload className="w-5 h-5" />
                    Trigger Backup Now
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Status Message Display */}
          {statusMessage && (
            <div className={`p-4 rounded-xl border flex items-start gap-3 animate-in fade-in duration-200 ${
              statusMessage.type === 'success' 
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                : statusMessage.type === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-blue-50 border-blue-200 text-blue-800'
            }`}>
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
              ) : statusMessage.type === 'error' ? (
                <XCircle className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
              ) : (
                <RefreshCw className="w-5 h-5 text-blue-500 animate-spin flex-shrink-0 mt-0.5" />
              )}
              <div className="text-xs font-semibold leading-relaxed">
                {statusMessage.text}
              </div>
            </div>
          )}

        </div>

        {/* Right Column: Ledger Metadata */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white shadow-lg h-full flex flex-col justify-between">
            <div>
              <h3 className="text-md font-mono text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <FileJson className="w-4 h-4 text-indigo-400" />
                Ledger Status
              </h3>

              <div className="space-y-4">
                <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/30">
                  <span className="text-[10px] font-mono text-slate-500 uppercase block">Backup Destination</span>
                  <span className="text-xs font-bold text-slate-200 mt-1 block">StockMaster_Backup.json</span>
                </div>

                <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/30">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-[10px] font-mono text-slate-500 uppercase block">Last Successful Sync</span>
                  </div>
                  <span className="text-xs font-bold font-mono text-slate-200 mt-1 block">
                    {settings.lastBackupTime 
                      ? new Date(settings.lastBackupTime).toLocaleString() 
                      : 'Never backed up'}
                  </span>
                </div>

                <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/30">
                  <span className="text-[10px] font-mono text-slate-500 uppercase block">Cloud File ID</span>
                  <span className="text-[11px] font-mono text-indigo-400 mt-1 block truncate">
                    {settings.lastFileId || 'Not created yet'}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-800">
              <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                <span>Format: Pure JSON</span>
                <ArrowRight className="w-3 h-3 text-slate-500" />
                <span>Interoperable</span>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
