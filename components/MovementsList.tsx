
import React, { useState, useEffect } from 'react';
import { InventoryMovement } from '../types';
import { getMovements } from '../services/inventoryService';
import { SearchIcon, ArrowUpRightIcon, ArrowDownLeftIcon, HistoryIcon, PlusIcon } from './Icons';

interface MovementsListProps {
  onRegisterNew: () => void;
}

const MovementsList: React.FC<MovementsListProps> = ({ onRegisterNew }) => {
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'IN' | 'OUT'>('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setMovements(getMovements());
  }, []);

  const filteredMovements = movements.filter(m => {
    const matchesFilter = filter === 'ALL' || m.type === filter;
    const matchesSearch = m.itemName.toLowerCase().includes(search.toLowerCase()) || 
                          (m.notes || '').toLowerCase().includes(search.toLowerCase()) ||
                          (m.requestedBy || '').toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <div className="h-full flex flex-col relative overflow-hidden bg-slate-50">
      {/* Header Sticky */}
      <div className="bg-white border-b border-slate-200 px-4 md:px-8 py-4 shrink-0 z-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div>
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                    Movimientos
                </h2>
                <p className="text-slate-400 text-xs mt-1">Historial de entradas y salidas de material</p>
            </div>
            
            <button 
                onClick={onRegisterNew}
                className="bg-purple-600 text-white px-5 py-2.5 rounded-xl flex items-center justify-center gap-2 hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/30 font-bold active:scale-95"
            >
                <PlusIcon className="w-5 h-5" />
                <span>Registrar</span>
            </button>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
           {/* Modern Pills Filter */}
           <div className="flex p-1 bg-slate-100 rounded-xl w-full md:w-auto shrink-0">
            <button
              onClick={() => setFilter('ALL')}
              className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-xs font-bold transition-all ${filter === 'ALL' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-600'}`}
            >
              Todos
            </button>
            <button
              onClick={() => setFilter('IN')}
              className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${filter === 'IN' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-emerald-600'}`}
            >
              Entradas
            </button>
            <button
              onClick={() => setFilter('OUT')}
              className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${filter === 'OUT' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500 hover:text-red-600'}`}
            >
              Salidas
            </button>
          </div>

          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-2.5 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar por artículo, responsable o nota..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-100 border-none rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Timeline List */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar pb-24 md:pb-8">
        <div className="max-w-4xl mx-auto space-y-3">
          {filteredMovements.map((move, index) => {
             const isLast = index === filteredMovements.length - 1;
             return (
              <div key={move.id} className="relative flex gap-4 group">
                {/* Timeline Line */}
                {!isLast && (
                    <div className="absolute left-[19px] top-10 bottom-[-12px] w-0.5 bg-slate-200 group-hover:bg-slate-300 transition-colors"></div>
                )}
                
                {/* Icon Marker */}
                <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center border-2 z-10 transition-colors ${
                    move.type === 'IN' 
                        ? 'bg-emerald-50 border-emerald-100 text-emerald-600' 
                        : 'bg-red-50 border-red-100 text-red-600'
                }`}>
                    {move.type === 'IN' ? <ArrowUpRightIcon className="w-5 h-5" /> : <ArrowDownLeftIcon className="w-5 h-5" />}
                </div>

                {/* Card Content */}
                <div className="flex-1 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start gap-3">
                        <div>
                            <h3 className="font-bold text-slate-800 text-sm md:text-base leading-tight">{move.itemName}</h3>
                            <div className="flex flex-wrap gap-2 mt-2">
                                <span className="text-[10px] text-slate-400 font-medium bg-slate-50 px-2 py-0.5 rounded-full border border-slate-100 flex items-center gap-1">
                                    🕒 {formatDate(move.date)}
                                </span>
                                {move.requestedBy && (
                                    <span className="text-[10px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100 flex items-center gap-1">
                                        👤 {move.requestedBy}
                                    </span>
                                )}
                                {move.stockAfter !== undefined && (
                                    <span className="text-[10px] text-slate-600 font-bold bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200 flex items-center gap-1">
                                        📦 Stock Resultante: {move.stockAfter}
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className={`text-xl font-bold font-mono ${move.type === 'IN' ? 'text-emerald-600' : 'text-red-600'}`}>
                            {move.type === 'IN' ? '+' : '-'}{move.quantity}
                        </div>
                    </div>
                    {move.notes && (
                        <div className="mt-3 text-sm text-slate-500 bg-slate-50 p-2 rounded-lg italic border border-slate-100/50">
                            "{move.notes}"
                        </div>
                    )}
                </div>
              </div>
             );
          })}

          {filteredMovements.length === 0 && (
            <div className="text-center py-20">
                <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <HistoryIcon className="w-10 h-10 text-slate-300" />
                </div>
                <p className="text-slate-500 font-medium">No se encontraron movimientos</p>
                <p className="text-slate-400 text-sm">Intenta ajustar los filtros</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MovementsList;
