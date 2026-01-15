
import React, { useState, useEffect, useMemo } from 'react';
import { InventoryItem } from '../types';

interface InventoryFormProps {
  item?: InventoryItem | null;
  existingItems: InventoryItem[]; // Recibimos todos los items para sacar las categorías/ubicaciones
  onSave: (item: InventoryItem) => void;
  onCancel: () => void;
}

const InventoryForm: React.FC<InventoryFormProps> = ({ item, existingItems, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<InventoryItem>>({
    name: '',
    category: '',
    quantity: 0,
    minQuantity: 0,
    location: '',
    price: 0,
    notes: ''
  });

  // Calcular listas únicas para los autocompletados
  const uniqueCategories = useMemo(() => 
    Array.from(new Set(existingItems.map(i => i.category).filter(Boolean))).sort(), 
  [existingItems]);

  const uniqueLocations = useMemo(() => 
    Array.from(new Set(existingItems.map(i => i.location).filter(Boolean))).sort(), 
  [existingItems]);

  useEffect(() => {
    if (item) {
      setFormData(item);
    }
  }, [item]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'quantity' || name === 'minQuantity' || name === 'price' 
        ? parseFloat(value) 
        : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newItem: InventoryItem = {
      id: item ? item.id : crypto.randomUUID(),
      lastUpdated: new Date().toISOString(),
      category: formData.category || 'General',
      location: formData.location || 'Sin asignar',
      ...(formData as InventoryItem),
    };
    onSave(newItem);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm transition-all">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-fade-in max-h-[90vh] flex flex-col">
        {/* Header Moderno */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-8 py-5 flex justify-between items-center shrink-0">
          <div>
            <h2 className="text-white text-xl font-bold">{item ? 'Editar Referencia' : 'Alta de Nuevo Artículo'}</h2>
            <p className="text-slate-400 text-xs mt-1">Completa los datos técnicos del material</p>
          </div>
          <button onClick={onCancel} className="text-white/60 hover:text-white bg-white/10 hover:bg-white/20 rounded-full w-8 h-8 flex items-center justify-center transition-all">✕</button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto custom-scrollbar">
          
          {/* Nombre Principal */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Descripción del Artículo</label>
            <input
              type="text"
              name="name"
              required
              autoFocus
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-slate-800 font-medium text-lg placeholder:text-slate-300"
              value={formData.name}
              onChange={handleChange}
              placeholder="Ej. MANGUERA 3x1.5 VERDE LIBRE HALÓGENOS"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Categoría con Datalist */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Categoría</label>
              <input
                list="categories-list"
                name="category"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                value={formData.category}
                onChange={handleChange}
                placeholder="Seleccionar o escribir..."
              />
              <datalist id="categories-list">
                {uniqueCategories.map(cat => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>

            {/* Ubicación con Datalist */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Ubicación Física</label>
              <input
                list="locations-list"
                name="location"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                value={formData.location}
                onChange={handleChange}
                placeholder="Seleccionar o escribir..."
              />
              <datalist id="locations-list">
                {uniqueLocations.map(loc => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 grid grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Stock Actual</label>
              <input
                type="number"
                name="quantity"
                min="0"
                required
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-mono font-bold text-slate-700"
                value={formData.quantity}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Stock Mínimo</label>
              <input
                type="number"
                name="minQuantity"
                min="0"
                required
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-mono"
                value={formData.minQuantity}
                onChange={handleChange}
              />
            </div>
             <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Precio Unit. (€)</label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-slate-400">€</span>
                <input
                  type="number"
                  name="price"
                  min="0"
                  step="0.01"
                  required
                  className="w-full pl-8 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-mono"
                  value={formData.price}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Observaciones / Notas</label>
            <textarea
              name="notes"
              className="w-full px-4 py-3 bg-amber-50 border border-amber-100 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none h-24 resize-none text-slate-600 text-sm"
              value={formData.notes || ''}
              onChange={handleChange}
              placeholder="Detalles técnicos, referencias cruzadas o notas importantes..."
            />
          </div>

          <div className="pt-2 flex gap-3 justify-end border-t border-slate-100 mt-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2.5 text-slate-600 font-bold hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-500/30 transition-all active:scale-95"
            >
              {item ? 'Guardar Cambios' : 'Crear Artículo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InventoryForm;
