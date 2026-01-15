
import React, { useState, useMemo } from 'react';
import { InventoryItem, MovementType } from '../types';
import { ArrowUpRightIcon, ArrowDownLeftIcon, SearchIcon, PackageIcon } from './Icons';

interface MovementFormProps {
  items: InventoryItem[]; // List of all items for selection
  initialItem?: InventoryItem; // Optional: if provided, skips selection
  preselectedType?: MovementType;
  onSave: (itemId: string, type: MovementType, quantity: number, notes: string, requestedBy: string) => void;
  onCancel: () => void;
}

const MovementForm: React.FC<MovementFormProps> = ({ items, initialItem, preselectedType = 'IN', onSave, onCancel }) => {
  const [selectedItem, setSelectedItem] = useState<InventoryItem | undefined>(initialItem);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [type, setType] = useState<MovementType>(preselectedType);
  const [quantity, setQuantity] = useState<number>(1);
  const [notes, setNotes] = useState<string>('');
  const [requestedBy, setRequestedBy] = useState<string>('');

  // Filter items for selection step
  const filteredItems = useMemo(() => {
    if (!searchTerm) return items;
    return items.filter(i => 
      i.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (i.category && i.category.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [items, searchTerm]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem || quantity <= 0) return;
    onSave(selectedItem.id, type, quantity, notes, requestedBy);
  };

  // Step 1: Select Item (if not provided)
  if (!selectedItem) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in flex flex-col max-h-[80vh]">
          <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
            <h2 className="text-lg font-bold text-slate-800">Seleccionar Artículo</h2>
            <button onClick={onCancel} className="text-slate-400 hover:text-slate-600 text-xl bg-slate-100 w-8 h-8 rounded-full flex items-center justify-center">✕</button>
          </div>
          
          <div className="p-4 border-b border-slate-100 bg-white">
             <div className="relative">
                <SearchIcon className="absolute left-3 top-2.5 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Buscar artículo por nombre..."
                  autoFocus
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
             </div>
          </div>

          <div className="overflow-y-auto flex-1 p-2 bg-slate-50 custom-scrollbar">
            {filteredItems.slice(0, 20).map(item => (
              <button
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className="w-full text-left p-3 hover:bg-white hover:shadow-sm rounded-xl flex items-center gap-3 transition-all border border-transparent hover:border-slate-100 group"
              >
                <div className="bg-blue-100 text-blue-600 p-2.5 rounded-xl shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <PackageIcon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-slate-800 truncate text-sm">{item.name}</div>
                  <div className="text-xs text-slate-500">Stock actual: <span className="font-mono font-bold text-slate-700">{item.quantity}</span> • {item.location}</div>
                </div>
              </button>
            ))}
            {filteredItems.length === 0 && (
              <div className="p-10 text-center text-slate-400 flex flex-col items-center">
                <PackageIcon className="w-10 h-10 mb-3 opacity-30" />
                <span className="text-sm">No se encontraron artículos.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Step 2: Movement Form
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in transform transition-all">
        <div className={`px-6 py-5 flex justify-between items-center ${type === 'IN' ? 'bg-gradient-to-r from-emerald-500 to-emerald-600' : 'bg-gradient-to-r from-red-500 to-red-600'}`}>
          <h2 className="text-white text-lg font-bold flex items-center gap-2">
            {type === 'IN' ? <ArrowUpRightIcon className="w-6 h-6" /> : <ArrowDownLeftIcon className="w-6 h-6" />}
            {type === 'IN' ? 'Entrada de Material' : 'Salida de Material'}
          </h2>
          <button onClick={onCancel} className="text-white/60 hover:text-white bg-white/20 hover:bg-white/30 rounded-full w-8 h-8 flex items-center justify-center transition-all">✕</button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Item Preview */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-start justify-between gap-3">
            <div>
               <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Artículo</div>
               <div className="text-slate-800 font-bold text-sm leading-snug">{selectedItem.name}</div>
               <div className="text-xs text-slate-500 mt-1">Ubicación: {selectedItem.location}</div>
            </div>
            <div className="text-right shrink-0">
               <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Stock</div>
               <div className="font-mono text-xl font-bold text-slate-700">{selectedItem.quantity}</div>
            </div>
          </div>

          {/* Type Toggle */}
          <div className="bg-slate-100 p-1.5 rounded-xl flex shadow-inner">
            <button
              type="button"
              onClick={() => setType('IN')}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${type === 'IN' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <ArrowUpRightIcon className="w-4 h-4" /> Entrada
            </button>
            <button
              type="button"
              onClick={() => setType('OUT')}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${type === 'OUT' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <ArrowDownLeftIcon className="w-4 h-4" /> Salida
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
             {/* Quantity */}
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Cantidad</label>
                <input
                type="number"
                min="1"
                required
                autoFocus
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-xl font-bold text-center text-slate-800"
                value={quantity}
                onChange={(e) => setQuantity(parseFloat(e.target.value))}
                />
            </div>
             {/* User */}
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Responsable</label>
                <input
                type="text"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-medium"
                placeholder="Nombre..."
                value={requestedBy}
                onChange={(e) => setRequestedBy(e.target.value)}
                />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Observaciones</label>
            <input
              type="text"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              placeholder="Ej. Para obra en planta 1..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="pt-2 flex gap-3">
            {!initialItem && (
               <button
               type="button"
               onClick={() => setSelectedItem(undefined)}
               className="px-4 py-3 text-slate-500 font-bold hover:bg-slate-100 rounded-xl transition-colors"
             >
               Atrás
             </button>
            )}
            
            <button
              type="submit"
              className={`flex-1 py-3 text-white font-bold rounded-xl shadow-lg transform active:scale-95 transition-all ${type === 'IN' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200' : 'bg-red-600 hover:bg-red-700 shadow-red-200'}`}
            >
              Confirmar Movimiento
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MovementForm;
