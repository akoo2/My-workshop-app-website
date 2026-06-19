import React, { useState } from 'react';
import { X, Loader2, ScanBarcode, Calendar, Phone } from 'lucide-react';
import { RepairRecord } from '../types';

interface RepairFormProps {
  onClose: () => void;
  onSubmit: (item: any) => Promise<void>;
  initialData?: RepairRecord;
}

export const RepairForm: React.FC<RepairFormProps> = ({ onClose, onSubmit, initialData }) => {
  const [formData, setFormData] = useState<Partial<RepairRecord>>(initialData || {
    customerName: '',
    customerPhone: '',
    deviceModel: '',
    serialNumber: '',
    repairType: '',
    cause: '',
    price: 0,
    status: 'In Progress',
    dateReceived: new Date().toISOString().split('T')[0],
    technicianNotes: ''
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await onSubmit(formData);
    setLoading(false);
    onClose();
  };

  const simulateScan = () => {
    // In a real app, this would trigger camera or listen for USB HID input
    // For now, it focuses and simulates a read
    const randomSerial = 'SN' + Math.random().toString(36).substr(2, 9).toUpperCase();
    setFormData(prev => ({ ...prev, serialNumber: randomSerial }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">
            {initialData ? 'Edit Repair Log' : 'New Repair Entry'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Device Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Customer Name</label>
                <input required name="customerName" value={formData.customerName} onChange={handleChange} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500" placeholder="e.g. John Doe" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                <div className="relative">
                  <input 
                    name="customerPhone" 
                    value={formData.customerPhone} 
                    onChange={handleChange} 
                    className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500" 
                    placeholder="e.g. (555) 123-4567" 
                  />
                  <Phone className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 pointer-events-none" />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Device Model</label>
                <input required name="deviceModel" value={formData.deviceModel} onChange={handleChange} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500" placeholder="e.g. Samsung UE55..." />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Serial Number</label>
                <div className="flex gap-2">
                  <input 
                    name="serialNumber" 
                    value={formData.serialNumber} 
                    onChange={handleChange} 
                    className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 font-mono" 
                    placeholder="Scan or type..." 
                  />
                  <button 
                    type="button"
                    onClick={simulateScan}
                    className="px-3 bg-slate-100 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-200 transition-colors flex items-center gap-2"
                    title="Simulate Barcode Scan"
                  >
                    <ScanBarcode className="w-5 h-5" />
                    <span className="text-xs font-medium hidden sm:inline">Scan</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Date Received</label>
                <div className="relative">
                  <input 
                    type="date" 
                    name="dateReceived" 
                    value={formData.dateReceived ? new Date(formData.dateReceived).toISOString().split('T')[0] : ''} 
                    onChange={handleChange} 
                    className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500" 
                  />
                  <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Repair Details */}
            <div className="border-t border-slate-100 pt-6">
                <h3 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-wider">Diagnosis & Repair</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Repair Type</label>
                        <select name="repairType" value={formData.repairType} onChange={handleChange} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500">
                            <option value="">Select Type...</option>
                            <option value="Mainboard Replacement">Mainboard Replacement</option>
                            <option value="Backlight Replacement">Backlight Replacement</option>
                            <option value="Power Supply Fix">Power Supply Fix</option>
                            <option value="Screen Replacement">Screen Replacement</option>
                            <option value="T-Con Board">T-Con Board</option>
                            <option value="Software Update">Software Update</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Current Status</label>
                        <select name="status" value={formData.status} onChange={handleChange} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500">
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Waiting for Parts">Waiting for Parts</option>
                            <option value="Completed">Completed</option>
                            <option value="Picked Up">Picked Up</option>
                            <option value="Unrepairable">Unrepairable</option>
                        </select>
                    </div>

                    <div className="col-span-2">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Cause of Break / Diagnosis</label>
                        <textarea 
                            name="cause" 
                            rows={2}
                            value={formData.cause} 
                            onChange={handleChange} 
                            className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500" 
                            placeholder="e.g. Short circuit on 12V rail, Water damage, Lightning strike..." 
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Price of Repair (IQD)</label>
                        <input type="number" min="0" step="0.01" name="price" value={formData.price} onChange={handleChange} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 font-bold text-slate-800" />
                    </div>
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
              <button type="button" onClick={onClose} className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition-colors">Cancel</button>
              <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-70 flex items-center gap-2">
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {initialData ? 'Update Record' : 'Log Repair'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};