import React, { useRef } from 'react';
import { X, Printer, ShieldCheck, Mail, Phone, Calendar, Hash } from 'lucide-react';
import { RepairRecord } from '../types';
import { PhoneActions } from './PhoneActions';

interface InvoiceModalProps {
  repair: RepairRecord;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ repair, onClose }) => {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  // Pricing calculations
  const totalAmount = repair.price || 0;
  const partCost = repair.partCost || 0;
  const laborCost = Math.max(0, totalAmount - partCost);
  const taxAmount = Math.round(totalAmount * 0.05); // 5% standard service tax
  const subtotal = totalAmount - taxAmount;

  const isPaid = repair.paymentMethod && repair.paymentMethod !== 'Unpaid';

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto print:p-0 print:bg-white print:relative">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col print:shadow-none print:rounded-none print:max-w-none print:w-full print:h-full">
        
        {/* Modal Controls (Hidden in Print) */}
        <div className="p-4 bg-slate-100 border-b border-slate-200 flex justify-between items-center print:hidden">
          <span className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
            <Hash className="w-4 h-4 text-indigo-500" />
            Invoice Preview
          </span>
          <div className="flex gap-2">
            <button 
              onClick={handlePrint}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors shadow"
            >
              <Printer className="w-4 h-4" />
              Print Receipt
            </button>
            <button 
              onClick={onClose} 
              className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-500 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Invoice Body Container */}
        <div ref={printRef} className="p-8 md:p-12 space-y-8 bg-white text-slate-800 print:p-0 print:text-black">
          
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-b border-slate-100 pb-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black text-sm shadow-md">
                  FT
                </div>
                <span className="text-xl font-black tracking-tight text-slate-900">FlowRepairTv</span>
              </div>
              <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
                Premium TV & Electronics Workshop<br />
                Erbil Center Branch, Kirkuk Road<br />
                Support: (750) 123-4567 • (770) 987-6543
              </p>
            </div>
            
            <div className="sm:text-right space-y-1">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">REPAIR INVOICE</h1>
              <p className="text-xs text-slate-500">Invoice ID: <span className="font-mono font-bold text-slate-700">{repair.id.substring(0, 8).toUpperCase()}</span></p>
              <div className="pt-2">
                <span className={`inline-block px-2.5 py-1 rounded text-xs font-bold uppercase tracking-wider ${
                  isPaid ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-rose-100 text-rose-800 border border-rose-200'
                }`}>
                  {isPaid ? `PAID via ${repair.paymentMethod}` : 'UNPAID / OUTSTANDING'}
                </span>
              </div>
            </div>
          </div>

          {/* Client Details & Dates Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50 p-6 rounded-xl border border-slate-100 print:bg-white print:border-none print:p-0">
            <div className="space-y-1.5">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Billed To</h3>
              <p className="text-sm font-bold text-slate-900">{repair.customerName}</p>
              {repair.customerPhone && (
                <div className="pt-1 print:hidden">
                  <PhoneActions
                    phoneNumber={repair.customerPhone}
                    customerName={repair.customerName}
                    ticketOrContext={`Invoice #${repair.id.substring(0, 8).toUpperCase()} for ${repair.deviceModel}`}
                    variant="compact"
                  />
                </div>
              )}
              {repair.customerPhone && (
                <p className="hidden print:block text-xs text-slate-500 font-mono">
                  Phone: {repair.customerPhone}
                </p>
              )}
            </div>

            <div className="space-y-1.5 sm:text-right">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Service Dates</h3>
              <p className="text-xs text-slate-700 font-medium">
                Received: <span className="font-mono font-bold">{new Date(repair.dateReceived).toLocaleDateString()}</span>
              </p>
              {repair.dateCompleted ? (
                <p className="text-xs text-slate-700 font-medium">
                  Repaired: <span className="font-mono font-bold">{new Date(repair.dateCompleted).toLocaleDateString()}</span>
                </p>
              ) : (
                <p className="text-xs text-amber-600 font-semibold italic">Service In-bench / Diagnostics Pending</p>
              )}
            </div>
          </div>

          {/* Device & Diagnostics Info */}
          <div className="space-y-2">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Device & Ticket Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-1 text-xs">
              <div>
                <span className="text-slate-400 block mb-0.5">Device Model</span>
                <span className="font-bold text-slate-900">{repair.deviceModel}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Serial Number</span>
                <span className="font-bold text-slate-900 font-mono">{repair.serialNumber || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Assigned Technician</span>
                <span className="font-bold text-slate-900">{repair.assignedTechnicianName || 'Workshop Staff'}</span>
              </div>
            </div>
            <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-lg text-xs mt-2 print:bg-white print:border-none print:p-0">
              <span className="text-slate-400 font-semibold block mb-1">Diagnosis & Work Done:</span>
              <p className="text-slate-700 italic leading-relaxed font-serif">
                "{repair.cause}" {repair.technicianNotes && `— ${repair.technicianNotes}`}
              </p>
            </div>
          </div>

          {/* Itemized Services Table */}
          <div className="space-y-3">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Itemized Charges</h3>
            <div className="border border-slate-100 rounded-xl overflow-hidden print:border-black">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider print:bg-white print:border-black">
                  <tr>
                    <th className="px-5 py-3">Description of Work / Hardware</th>
                    <th className="px-5 py-3 text-right">Total (IQD)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 print:divide-black">
                  <tr>
                    <td className="px-5 py-4">
                      <span className="font-semibold text-slate-900 block">{repair.repairType}</span>
                      <span className="text-slate-400 text-[11px] mt-0.5 block">Diagnostics, labor service fee, panel restoration and safety check.</span>
                    </td>
                    <td className="px-5 py-4 text-right font-semibold font-mono text-slate-900">
                      {laborCost.toLocaleString()} IQD
                    </td>
                  </tr>
                  {partCost > 0 && (
                    <tr>
                      <td className="px-5 py-4">
                        <span className="font-semibold text-slate-900 block">TV Replacement Component Hardware</span>
                        <span className="text-slate-400 text-[11px] mt-0.5 block">Replacement boards, backlights, panels, or chips checkout.</span>
                      </td>
                      <td className="px-5 py-4 text-right font-semibold font-mono text-slate-900">
                        {partCost.toLocaleString()} IQD
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Summary Column */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6 pt-4">
            <div className="max-w-xs space-y-2 text-xs text-slate-400 leading-relaxed italic">
              <p>
                <strong>Warranty Terms:</strong> All FlowRepairTv backlight installations and component replacements carry a strict 90-day warranty. Warranty is void if the rear security tamper seals are broken or damaged.
              </p>
            </div>
            
            <div className="w-full sm:w-64 space-y-2 text-xs">
              <div className="flex justify-between items-center text-slate-500">
                <span>Subtotal (Net):</span>
                <span className="font-mono">{subtotal.toLocaleString()} IQD</span>
              </div>
              <div className="flex justify-between items-center text-slate-500">
                <span>Workshop Service Tax (5%):</span>
                <span className="font-mono">{taxAmount.toLocaleString()} IQD</span>
              </div>
              <div className="flex justify-between items-center text-sm font-black text-slate-900 border-t border-slate-100 pt-2 text-base">
                <span>Grand Total:</span>
                <span className="font-mono">{totalAmount.toLocaleString()} IQD</span>
              </div>
            </div>
          </div>

          {/* Footer & Signature lines */}
          <div className="border-t border-slate-100 pt-8 flex justify-between items-end gap-12 text-center text-slate-400 text-[10px] print:text-black">
            <div className="w-40 border-b border-dashed border-slate-300 pb-1 flex flex-col items-center">
              <span className="text-slate-500 font-medium">Technician Signature</span>
            </div>
            <div>
              <p className="font-mono">Thank you for choosing FlowRepairTv!</p>
              <p className="mt-1">FlowRepairTv Tech Gateway • Generated on {new Date().toLocaleDateString()}</p>
            </div>
            <div className="w-40 border-b border-dashed border-slate-300 pb-1 flex flex-col items-center">
              <span className="text-slate-500 font-medium">Customer Signature</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
