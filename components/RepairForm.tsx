import React, { useState, useEffect } from 'react';
import { X, Loader2, ScanBarcode, Calendar, Phone } from 'lucide-react';
import { RepairRecord, InventoryItem, AllowedUser, User } from '../types';
import { getInventory } from '../services/inventoryService';
import { getUsers } from '../services/userService';
import { BarcodeScannerModal } from './BarcodeScannerModal';
import { PhoneActions } from './PhoneActions';

interface RepairFormProps {
  onClose: () => void;
  onSubmit: (item: any) => Promise<void>;
  initialData?: RepairRecord;
  currentUser?: User | null;
}

export const RepairForm: React.FC<RepairFormProps> = ({ onClose, onSubmit, initialData, currentUser }) => {
  const defaultTechEmail = currentUser?.username || '';
  const defaultTechName = currentUser?.name || currentUser?.username || '';

  const [formData, setFormData] = useState<Partial<RepairRecord>>(initialData || {
    customerName: '',
    customerPhone: '',
    deviceModel: '',
    serialNumber: '',
    repairType: '',
    cause: '',
    price: 0,
    partCost: 0,
    paymentMethod: 'Unpaid',
    status: 'Pending',
    dateReceived: new Date().toISOString().split('T')[0],
    technicianNotes: '',
    assignedTechnician: defaultTechEmail,
    assignedTechnicianName: defaultTechName,
    usedPartId: ''
  });

  const [loading, setLoading] = useState(false);
  const [parts, setParts] = useState<InventoryItem[]>([]);
  const [technicians, setTechnicians] = useState<AllowedUser[]>([]);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  useEffect(() => {
    const fetchDependencies = async () => {
      try {
        const [allParts, allUsers] = await Promise.all([
          getInventory(),
          getUsers()
        ]);
        // Parts with stock OR currently linked to this repair ticket
        setParts(allParts.filter(p => p.quantity > 0 || p.id === initialData?.usedPartId));
        setTechnicians(allUsers);
      } catch (err) {
        console.error("Error loading dependencies in RepairForm:", err);
      }
    };
    fetchDependencies();
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' || name === 'partCost' ? Number(value) : value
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
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium text-slate-700">Phone Number</label>
                  {formData.customerPhone && (
                    <PhoneActions 
                      phoneNumber={formData.customerPhone} 
                      customerName={formData.customerName || 'Customer'}
                      ticketOrContext={formData.deviceModel ? `Repair for ${formData.deviceModel}` : 'Repair ticket'}
                      variant="compact"
                    />
                  )}
                </div>
                <div className="relative">
                  <input 
                    name="customerPhone" 
                    value={formData.customerPhone || ''} 
                    onChange={handleChange} 
                    className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500" 
                    placeholder="e.g. 0750 123 4567" 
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
                    value={formData.serialNumber || ''} 
                    onChange={handleChange} 
                    className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 font-mono text-sm" 
                    placeholder="Scan barcode or type..." 
                  />
                  <button 
                    type="button"
                    onClick={() => setIsScannerOpen(true)}
                    className="px-3.5 bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 font-semibold rounded-lg transition-colors flex items-center gap-1.5 shrink-0"
                    title="Camera Barcode / Serial Scanner"
                  >
                    <ScanBarcode className="w-4 h-4" />
                    <span className="text-xs">Scan Barcode</span>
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
                            <option value="Pending">Pending (Diagnosing)</option>
                            <option value="Pending Acceptance">Pending Acceptance (Quote Sent)</option>
                            <option value="In Progress">In Progress (Repairing)</option>
                            <option value="Waiting for Parts">Waiting for Parts</option>
                            <option value="Completed">Completed (Ready for Pickup)</option>
                            <option value="Picked Up">Picked Up (Done & Paid)</option>
                            <option value="Unrepairable">Unrepairable / Declined</option>
                        </select>
                    </div>

                    <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="block text-sm font-medium text-slate-700">Assign Technician</label>
                          {defaultTechEmail && formData.assignedTechnician !== defaultTechEmail && (
                            <button
                              type="button"
                              onClick={() => {
                                setFormData(prev => ({
                                  ...prev,
                                  assignedTechnician: defaultTechEmail,
                                  assignedTechnicianName: defaultTechName
                                }));
                              }}
                              className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 underline"
                            >
                              Assign to Me
                            </button>
                          )}
                        </div>
                        <select 
                          name="assignedTechnician" 
                          value={formData.assignedTechnician || ''} 
                          onChange={(e) => {
                            const email = e.target.value;
                            const tech = technicians.find(t => t.email.toLowerCase() === email.toLowerCase());
                            setFormData(prev => ({
                              ...prev,
                              assignedTechnician: email,
                              assignedTechnicianName: tech ? tech.name : (email === defaultTechEmail ? defaultTechName : email)
                            }));
                          }} 
                          className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 text-sm"
                        >
                            <option value="">Unassigned</option>
                            {technicians.map(tech => (
                              <option key={tech.email} value={tech.email}>
                                {tech.name || tech.email} ({tech.role})
                              </option>
                            ))}
                        </select>
                        {formData.assignedTechnician && (
                          <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"></span>
                            Logged as completed / serviced by: <strong className="text-slate-800">{formData.assignedTechnicianName || formData.assignedTechnician}</strong>
                          </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Link Inventory Part (Auto-Deduct)</label>
                        <select 
                          name="usedPartId" 
                          value={formData.usedPartId || ''} 
                          onChange={(e) => {
                            const partId = e.target.value;
                            const part = parts.find(p => p.id === partId);
                            setFormData(prev => {
                              const notePrefix = part ? `[Used Part: ${part.name} (SKU: ${part.sku || 'N/A'})]\n` : '';
                              return {
                                ...prev,
                                usedPartId: partId,
                                partCost: part ? part.price : prev.partCost,
                                technicianNotes: part 
                                  ? notePrefix + (prev.technicianNotes || '') 
                                  : prev.technicianNotes
                              };
                            });
                          }} 
                          className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 text-sm"
                        >
                            <option value="">No parts checked out</option>
                            {parts.map(p => (
                              <option key={p.id} value={p.id}>
                                {p.name} [{p.quantity} in stock]
                              </option>
                            ))}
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
                        <label className="block text-sm font-medium text-slate-700 mb-1">Total Charged Price (IQD)</label>
                        <input type="number" min="0" step="1" name="price" value={formData.price} onChange={handleChange} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 font-bold text-slate-800" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Replacement Part Cost (IQD)</label>
                        <input type="number" min="0" step="1" name="partCost" value={formData.partCost || 0} onChange={handleChange} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 font-bold text-slate-800" placeholder="e.g. 15000" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Payment Method</label>
                        <select name="paymentMethod" value={formData.paymentMethod || 'Unpaid'} onChange={handleChange} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500">
                            <option value="Unpaid">Unpaid</option>
                            <option value="Cash">Cash</option>
                            <option value="Card">Card</option>
                            <option value="Bank Transfer">Bank Transfer</option>
                        </select>
                    </div>

                    <div className="col-span-2">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Technician / General Notes</label>
                        <textarea 
                            name="technicianNotes" 
                            rows={2}
                            value={formData.technicianNotes || ''} 
                            onChange={handleChange} 
                            className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 text-sm" 
                            placeholder="e.g. Installed new LED strips on the back-chassis. Backlight tested for 2 hours..." 
                        />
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

      <BarcodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScan={(scanned) => {
          setFormData(prev => ({ ...prev, serialNumber: scanned }));
        }}
        title="Scan Device Barcode / Serial Number"
      />
    </div>
  );
};