import React, { useRef } from 'react';
import { X, Printer, ScanBarcode, ShieldCheck, Tag, Tv } from 'lucide-react';
import { RepairRecord } from '../types';

interface BarcodeTagModalProps {
  repair: RepairRecord;
  onClose: () => void;
}

export const BarcodeTagModal: React.FC<BarcodeTagModalProps> = ({ repair, onClose }) => {
  const tagRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  // Generate simple bar representation or clean barcode string
  const displayCode = repair.serialNumber || repair.id.substring(0, 10).toUpperCase();

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 text-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-800 animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-600/20 text-indigo-400 rounded-xl border border-indigo-500/30">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Workshop Casing Tag</h3>
              <p className="text-xs text-slate-400">Print label to attach to back of TV</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tag Preview Area */}
        <div className="p-6 bg-slate-800/50 flex flex-col items-center">
          
          <div 
            ref={tagRef} 
            className="bg-white text-slate-900 p-4 rounded-xl shadow-lg border-2 border-slate-300 w-full max-w-[340px] font-sans printable-tag space-y-3"
          >
            <div className="flex justify-between items-start border-b border-slate-300 pb-2">
              <div>
                <span className="text-[10px] uppercase font-black tracking-wider text-indigo-700 block">FLOWREPAIR SERVICE TAG</span>
                <span className="text-xs font-bold text-slate-900">ID: #{repair.id.substring(0, 8).toUpperCase()}</span>
              </div>
              <div className="text-right">
                <span className="text-[9px] text-slate-500 block">RECEIVED</span>
                <span className="text-[11px] font-mono font-semibold">{repair.dateReceived?.split('T')[0] || repair.dateReceived}</span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-1 text-slate-800">
                <Tv className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span className="text-xs font-black truncate">{repair.deviceModel}</span>
              </div>
              <div className="text-[11px] text-slate-600 flex justify-between">
                <span>Cust: <strong className="text-slate-900">{repair.customerName}</strong></span>
                <span className="font-mono">{repair.customerPhone}</span>
              </div>
            </div>

            {/* Simulated Barcode */}
            <div className="bg-slate-50 border border-slate-300 rounded p-2 text-center space-y-1">
              <div className="h-10 flex items-center justify-center gap-[2px] overflow-hidden px-2">
                {/* Visual barcode line representation */}
                {[...Array(32)].map((_, i) => (
                  <div 
                    key={i} 
                    className={`h-full ${i % 3 === 0 ? 'w-[3px] bg-black' : i % 2 === 0 ? 'w-[1px] bg-slate-800' : 'w-[2px] bg-slate-900'}`} 
                  />
                ))}
              </div>
              <p className="font-mono font-bold text-xs tracking-widest text-slate-800">
                {displayCode}
              </p>
            </div>

            <div className="flex justify-between items-center pt-1 border-t border-slate-200 text-[10px] text-slate-500">
              <span>Tech: {repair.assignedTechnicianName || 'Workshop Staff'}</span>
              <span className="font-semibold text-indigo-700">30-DAY WARRANTY</span>
            </div>
          </div>

        </div>

        {/* Actions */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-between items-center">
          <p className="text-xs text-slate-400">Standard 2"x3" Thermal Label Compatible</p>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition-colors"
            >
              Close
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg transition-colors flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              Print Label Tag
            </button>
          </div>
        </div>

      </div>

      {/* Embedded print styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .printable-tag, .printable-tag * {
            visibility: visible;
          }
          .printable-tag {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: 1px solid #000;
            box-shadow: none !important;
          }
        }
      `}</style>
    </div>
  );
};
