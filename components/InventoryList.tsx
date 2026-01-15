
import React, { useState, useMemo } from 'react';
import { InventoryItem } from '../types';
import { calculateStatus, getStatusColor } from '../services/inventoryService';
import { SearchIcon, PlusIcon, EditIcon, MapPinIcon } from './Icons';

interface InventoryListProps {
  items: InventoryItem[];
  onEdit: (item: InventoryItem) => void;
  onDelete: (id: string) => void;
  onAdd: () => void;
  onMovement: (item: InventoryItem, type: 'IN' | 'OUT') => void;
}

const InventoryList: React.FC<InventoryListProps> = ({ items, onEdit, onAdd }) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'low'>('all');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  // Extraer categorías únicas
  const categories = useMemo(() => {
    const cats = new Set(items.map(i => i.category).filter(Boolean));
    return Array.from(cats).sort();
  }, [items]);

  // Extraer ubicaciones únicas
  const locations = useMemo(() => {
    const locs = new Set(items.map(i => i.location).filter(Boolean));
    return Array.from(locs).sort();
  }, [items]);

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) || 
                          (item.notes || '').toLowerCase().includes(search.toLowerCase()) ||
                          item.id.toLowerCase().includes(search.toLowerCase());
    
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    const matchesLocation = locationFilter === 'all' || item.location === locationFilter;
    
    const status = calculateStatus(item);
    const matchesStock = stockFilter === 'all' || (stockFilter === 'low' && status !== 'En Stock');

    return matchesSearch && matchesCategory && matchesLocation && matchesStock;
  });

  return (
    <div className="flex flex-col h-full relative">
      
      {/* --- DESKTOP HEADER --- */}
      <div className="hidden md:block bg-white border-b border-slate-200 px-6 py-4 shrink-0">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Inventario</h2>
            <p className="text-slate-500 text-sm">{filteredItems.length} artículos mostrados</p>
          </div>
          <button 
            onClick={onAdd}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 hover:bg-blue-700 transition-all font-bold shadow-lg shadow-blue-500/30"
          >
            <PlusIcon className="w-5 h-5" />
            <span>Nuevo Artículo</span>
          </button>
        </div>
        
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-4 relative">
            <SearchIcon className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-span-3">
            <select 
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer text-slate-700"
            >
              <option value="all">Todas las Categorías</option>
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
          <div className="col-span-3">
            <select 
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer text-slate-700"
            >
              <option value="all">Todas las Ubicaciones</option>
              {locations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
            </select>
          </div>
          <div className="col-span-2">
            <select 
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value as 'all' | 'low')}
              className={`w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer font-medium ${stockFilter === 'low' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-slate-50 text-slate-700'}`}
            >
              <option value="all">Todo</option>
              <option value="low">⚠️ Agotados</option>
            </select>
          </div>
        </div>
      </div>

      {/* --- MOBILE HEADER (Compact) --- */}
      <div className="md:hidden bg-white border-b border-slate-200 p-4 shrink-0 flex flex-col gap-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-2.5 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar artículo..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setShowFiltersMobile(!showFiltersMobile)}
            className={`p-2 rounded-xl border ${showFiltersMobile ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-white border-slate-200 text-slate-500'}`}
          >
            <span className="text-xs font-bold px-1">Filtros</span>
          </button>
        </div>
        
        {/* Mobile Collapsible Filters */}
        {showFiltersMobile && (
          <div className="grid grid-cols-2 gap-2 animate-fade-in">
             <select 
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
            >
              <option value="all">Cat: Todas</option>
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
             <select 
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
            >
              <option value="all">Ubi: Todas</option>
              {locations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
            </select>
             <select 
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value as 'all' | 'low')}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm col-span-2"
            >
              <option value="all">Estado: Todos</option>
              <option value="low">⚠️ Solo Agotados/Bajos</option>
            </select>
          </div>
        )}
      </div>

      {/* --- CONTENT AREA (Scrollable) --- */}
      <div className="flex-1 overflow-y-auto bg-slate-50 p-4 md:p-6 custom-scrollbar">
        
        {/* Desktop Table */}
        <div className="hidden md:block bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider border-b border-slate-200 sticky top-0 z-10">
              <tr>
                <th className="px-6 py-4 w-1/3">Artículo / Referencia</th>
                <th className="px-6 py-4 text-center">Estado Stock</th>
                {/* Actions column removed */}
                <th className="px-6 py-4 text-right">Valor (€)</th>
                <th className="px-6 py-4">Ubicación</th>
                <th className="px-6 py-4 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.map(item => {
                const status = calculateStatus(item);
                return (
                  <tr key={item.id} className="hover:bg-blue-50/40 transition-colors group">
                    <td className="px-6 py-3">
                      <div className="font-bold text-slate-800 text-sm">{item.name}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{item.category}</div>
                    </td>
                    <td className="px-6 py-3 text-center">
                      <div className="flex flex-col items-center">
                        <span className={`font-mono font-bold text-lg ${item.quantity <= item.minQuantity ? 'text-red-600' : 'text-slate-700'}`}>
                          {item.quantity}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusColor(status)}`}>
                          {status}
                        </span>
                      </div>
                    </td>
                    {/* Actions TD removed */}
                    <td className="px-6 py-3 text-right font-mono text-sm text-slate-600">
                      {item.price > 0 ? `€${item.price}` : '-'}
                    </td>
                    <td className="px-6 py-3 text-sm text-slate-600">
                      {item.location}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <button onClick={() => onEdit(item)} className="text-slate-400 hover:text-blue-600 p-2 rounded-full hover:bg-slate-50 transition-colors" title="Ver Ficha / Editar">
                        <EditIcon className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredItems.length === 0 && (
            <div className="p-10 text-center text-slate-400">No se encontraron artículos.</div>
          )}
        </div>

        {/* Mobile Cards List */}
        <div className="md:hidden space-y-3 pb-20">
          {filteredItems.map(item => {
            const status = calculateStatus(item);
            return (
              <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 relative">
                <div className="flex justify-between items-start gap-2 mb-2 pr-8">
                  <h3 className="font-bold text-slate-800 text-sm leading-tight">{item.name}</h3>
                  <span className={`shrink-0 px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusColor(status)}`}>
                    {status}
                  </span>
                </div>
                
                {/* Absolute Edit Button top-right */}
                <button 
                  onClick={() => onEdit(item)} 
                  className="absolute top-3 right-3 text-slate-400 hover:text-blue-600"
                >
                  <EditIcon className="w-5 h-5" />
                </button>

                <div className="text-xs text-slate-500 mb-4 flex flex-wrap gap-2">
                   <span className="bg-slate-100 px-2 py-0.5 rounded border border-slate-200">{item.category}</span>
                   <span className="bg-slate-100 px-2 py-0.5 rounded border border-slate-200 flex items-center gap-1">
                     <MapPinIcon className="w-3 h-3"/> {item.location}
                   </span>
                </div>
                
                <div className="flex items-center gap-4 border-t border-slate-50 pt-3">
                    <div className="flex-1 text-center border-r border-slate-100">
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Stock</p>
                      <p className={`text-xl font-bold ${item.quantity <= item.minQuantity ? 'text-red-600' : 'text-slate-800'}`}>
                        {item.quantity}
                      </p>
                    </div>
                    <div className="flex-1 text-center border-r border-slate-100">
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Mínimo</p>
                      <p className="text-lg font-medium text-slate-500">{item.minQuantity}</p>
                    </div>
                    <div className="flex-1 text-center">
                       <p className="text-[10px] text-slate-400 uppercase font-bold">Precio</p>
                       <p className="text-lg font-mono text-slate-600">{item.price > 0 ? `€${item.price}` : '-'}</p>
                    </div>
                </div>
              </div>
            );
          })}
          {filteredItems.length === 0 && (
            <div className="p-10 text-center text-slate-400">No hay resultados.</div>
          )}
        </div>
      </div>

      {/* --- MOBILE FLOATING ACTION BUTTON (FAB) --- */}
      <button 
        onClick={onAdd}
        className="md:hidden fixed bottom-20 right-4 w-14 h-14 bg-blue-600 text-white rounded-full shadow-xl shadow-blue-600/40 flex items-center justify-center z-40 active:scale-90 transition-transform"
        aria-label="Añadir artículo"
      >
        <PlusIcon className="w-8 h-8" />
      </button>

    </div>
  );
};

export default InventoryList;
