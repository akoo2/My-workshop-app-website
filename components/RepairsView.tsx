import React, { useState, useMemo } from 'react';
import { Search, Plus, Edit2, Trash2, CheckCircle2, Clock, XCircle, Wrench } from 'lucide-react';
import { RepairRecord, UserRole } from '../types';

interface RepairsViewProps {
  repairs: RepairRecord[];
  onAdd: () => void;
  onEdit: (item: RepairRecord) => void;
  onDelete: (id: string) => void;
  userRole: UserRole;
}

export const RepairsView: React.FC<RepairsViewProps> = ({ repairs, onAdd, onEdit, onDelete, userRole }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const canDelete = userRole === 'ADMIN' || userRole === 'OWNER';

  const filteredRepairs = useMemo(() => {
    return repairs.filter(r => 
      r.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.customerPhone && r.customerPhone.includes(searchTerm)) ||
      r.deviceModel.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.id.includes(searchTerm)
    );
  }, [repairs, searchTerm]);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Completed': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Picked Up': return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'In Progress': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Waiting for Parts': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Unrepairable': return 'bg-rose-50 text-rose-700 border-rose-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row gap-4 justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Wrench className="w-5 h-5 text-indigo-600" />
          Repair Log
        </h2>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search by name, phone, serial..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 w-full md:w-64"
            />
          </div>
          
          <button 
            onClick={onAdd}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Log Repair
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 text-slate-700 font-semibold sticky top-0 z-10 shadow-sm">
            <tr>
              <th className="px-6 py-4">Device Info</th>
              <th className="px-6 py-4">Diagnosis / Repair</th>
              <th className="px-6 py-4">Date & Serial</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Price</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredRepairs.length > 0 ? filteredRepairs.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-medium text-slate-900">{item.deviceModel}</span>
                    <div className="flex flex-col text-xs text-slate-500 mt-1">
                      <span>{item.customerName}</span>
                      {item.customerPhone && <span className="text-slate-400">{item.customerPhone}</span>}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col max-w-xs">
                    <span className="text-slate-800 font-medium">{item.repairType}</span>
                    <span className="text-xs text-slate-500 truncate" title={item.cause}>{item.cause}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-slate-900 font-mono text-xs">{item.serialNumber}</span>
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(item.dateReceived).toLocaleDateString()}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(item.status)}`}>
                    {item.status === 'Completed' && <CheckCircle2 className="w-3 h-3" />}
                    {item.status === 'Unrepairable' && <XCircle className="w-3 h-3" />}
                    {item.status === 'In Progress' && <Clock className="w-3 h-3" />}
                    {item.status}
                  </span>
                </td>
                <td className="px-6 py-4 font-medium text-slate-900">
                  {item.price.toLocaleString()} IQD
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => onEdit(item)} className="p-2 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-lg transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    {canDelete && (
                      <button onClick={() => onDelete(item.id)} className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                  <Wrench className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                  No repairs logged yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};