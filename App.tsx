
import React, { useState, useEffect } from 'react';
import { InventoryItem, ViewMode, MovementType } from './types';
import { getInventory, saveInventory, registerMovement } from './services/inventoryService';
import Dashboard from './components/Dashboard';
import InventoryList from './components/InventoryList';
import MovementsList from './components/MovementsList';
import AIAssistant from './components/AIAssistant';
import InventoryForm from './components/InventoryForm';
import MovementForm from './components/MovementForm';
import { LayoutDashboardIcon, PackageIcon, BrainCircuitIcon, HistoryIcon } from './components/Icons';

const App: React.FC = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [currentView, setCurrentView] = useState<ViewMode>('dashboard');
  
  // Modals state
  const [editingItem, setEditingItem] = useState<InventoryItem | null | undefined>(undefined); 
  const [movementModal, setMovementModal] = useState<{ item?: InventoryItem, type: MovementType } | null>(null);

  // Initialize data on load
  useEffect(() => {
    const data = getInventory();
    setItems(data);
  }, []);

  // Save data whenever it changes (auto-persistence for manual edits)
  useEffect(() => {
    if (items.length > 0) {
      saveInventory(items);
    }
  }, [items]);

  const handleSaveItem = (item: InventoryItem) => {
    setItems(prev => {
      const exists = prev.find(i => i.id === item.id);
      if (exists) {
        return prev.map(i => i.id === item.id ? item : i);
      }
      return [...prev, item];
    });
    setEditingItem(undefined);
  };

  const handleDeleteItem = (id: string) => {
    if (confirm('¿Estás seguro de eliminar este producto?')) {
      setItems(prev => prev.filter(i => i.id !== id));
    }
  };

  const handleRegisterMovement = (itemId: string, type: MovementType, quantity: number, notes: string, requestedBy: string) => {
    const result = registerMovement(items, itemId, type, quantity, notes, requestedBy);
    if (result) {
      setItems(result.updatedItems);
      setMovementModal(null);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 shrink-0 z-20">
        <div className="p-6">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            SmartStock
          </h1>
          <p className="text-xs text-slate-400 mt-1">Gestión de Inventario v1.0</p>
        </div>
        
        <nav className="flex-1 px-4 space-y-2">
          <button 
            onClick={() => setCurrentView('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${currentView === 'dashboard' ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <LayoutDashboardIcon className="w-5 h-5" />
            Dashboard
          </button>
          
          <button 
            onClick={() => setCurrentView('inventory')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${currentView === 'inventory' ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <PackageIcon className="w-5 h-5" />
            Inventario
          </button>

          <button 
            onClick={() => setCurrentView('movements')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${currentView === 'movements' ? 'bg-purple-50 text-purple-600 font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <HistoryIcon className="w-5 h-5" />
            Movimientos
          </button>
          
          <button 
            onClick={() => setCurrentView('assistant')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${currentView === 'assistant' ? 'bg-indigo-50 text-indigo-600 font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <BrainCircuitIcon className="w-5 h-5" />
            Asistente IA
          </button>
        </nav>

        <div className="p-6 border-t border-slate-100">
          <div className="bg-slate-50 p-3 rounded-lg flex items-center gap-3">
             <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">US</div>
             <div>
               <p className="text-sm font-bold text-slate-700">Usuario Demo</p>
               <p className="text-xs text-green-500 flex items-center gap-1">● Online</p>
             </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative bg-slate-50">
        
        {/* Mobile Header */}
        <div className="md:hidden bg-white p-4 border-b border-slate-200 flex justify-between items-center shadow-sm z-30 shrink-0">
          <span className="font-bold text-lg text-primary">SmartStock</span>
          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">US</div>
        </div>

        {/* Content Container - NOW FULL HEIGHT with NO GLOBAL SCROLL */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          {currentView === 'dashboard' && <Dashboard items={items} />}
          {currentView === 'inventory' && (
            <InventoryList 
              items={items} 
              onAdd={() => setEditingItem(null)} 
              onEdit={setEditingItem} 
              onDelete={handleDeleteItem} 
              onMovement={(item, type) => setMovementModal({ item, type })}
            />
          )}
          {currentView === 'movements' && (
            <MovementsList 
               onRegisterNew={() => setMovementModal({ type: 'IN' })}
            />
          )}
          {currentView === 'assistant' && <AIAssistant inventory={items} />}
        </div>

        {/* Mobile Navigation Bar (Bottom Sticky) */}
        <div className="md:hidden shrink-0 bg-white border-t border-slate-200 flex justify-around p-3 pb-5 z-30 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
           <button 
            onClick={() => setCurrentView('dashboard')}
            className={`flex flex-col items-center gap-1 text-xs ${currentView === 'dashboard' ? 'text-primary font-bold' : 'text-slate-400'}`}
          >
            <LayoutDashboardIcon className="w-6 h-6" />
            Inicio
          </button>
           <button 
            onClick={() => setCurrentView('inventory')}
            className={`flex flex-col items-center gap-1 text-xs ${currentView === 'inventory' ? 'text-primary font-bold' : 'text-slate-400'}`}
          >
            <PackageIcon className="w-6 h-6" />
            Items
          </button>
           <button 
            onClick={() => setCurrentView('movements')}
            className={`flex flex-col items-center gap-1 text-xs ${currentView === 'movements' ? 'text-purple-600 font-bold' : 'text-slate-400'}`}
          >
            <HistoryIcon className="w-6 h-6" />
            Mov.
          </button>
           <button 
            onClick={() => setCurrentView('assistant')}
            className={`flex flex-col items-center gap-1 text-xs ${currentView === 'assistant' ? 'text-indigo-600 font-bold' : 'text-slate-400'}`}
          >
            <BrainCircuitIcon className="w-6 h-6" />
            IA
          </button>
        </div>
      </main>

      {/* Edit/Create Modal */}
      {editingItem !== undefined && (
        <InventoryForm 
          item={editingItem} 
          existingItems={items}
          onSave={handleSaveItem} 
          onCancel={() => setEditingItem(undefined)} 
        />
      )}

      {/* Movement Modal */}
      {movementModal && (
        <MovementForm
          items={items}
          initialItem={movementModal.item}
          preselectedType={movementModal.type}
          onSave={handleRegisterMovement}
          onCancel={() => setMovementModal(null)}
        />
      )}
    </div>
  );
};

export default App;
