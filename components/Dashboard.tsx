import React from 'react';
import { InventoryItem, StockStatus } from '../types';
import { calculateStatus } from '../services/inventoryService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { AlertTriangleIcon, PackageIcon, MapPinIcon, BrainCircuitIcon } from './Icons';

interface DashboardProps {
  items: InventoryItem[];
}

const Dashboard: React.FC<DashboardProps> = ({ items }) => {
  const totalItems = items.length;
  const totalQuantity = items.reduce((acc, item) => acc + item.quantity, 0);
  
  // Calcular valor total asumiendo precio 0 si no está definido
  const totalValue = items.reduce((acc, item) => acc + (item.quantity * (item.price || 0)), 0);
  
  const lowStockItems = items.filter(item => calculateStatus(item) !== StockStatus.IN_STOCK);
  const lowStockCount = lowStockItems.length;

  // Prepare data for Category Chart (Top 7 categories to avoid clutter)
  const categoryRaw = Object.values(items.reduce((acc, item) => {
    const cat = item.category || 'Sin Cat.';
    if (!acc[cat]) acc[cat] = { name: cat, value: 0 };
    acc[cat].value += item.quantity;
    return acc;
  }, {} as Record<string, { name: string, value: number }>)) as { name: string, value: number }[];
  
  const categoryData = categoryRaw.sort((a, b) => b.value - a.value).slice(0, 7);

  // Prepare data for Status Chart
  const statusCounts = items.reduce((acc, item) => {
    const status = calculateStatus(item);
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const statusData = [
    { name: 'En Stock', value: statusCounts[StockStatus.IN_STOCK] || 0, color: '#10b981' }, // Emerald 500
    { name: 'Bajo Stock', value: statusCounts[StockStatus.LOW_STOCK] || 0, color: '#f59e0b' }, // Amber 500
    { name: 'Agotado', value: statusCounts[StockStatus.OUT_OF_STOCK] || 0, color: '#ef4444' }, // Red 500
  ].filter(d => d.value > 0);

  return (
    <div className="h-full overflow-y-auto p-4 md:p-8 custom-scrollbar space-y-6 animate-fade-in pb-20 md:pb-8">
      
      {/* Summary Cards with Gradients */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Products */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-5 rounded-2xl shadow-lg shadow-blue-200 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-20">
            <PackageIcon className="w-16 h-16" />
          </div>
          <div>
            <p className="text-blue-100 text-sm font-medium mb-1">Referencias Únicas</p>
            <p className="text-3xl font-bold tracking-tight">{totalItems}</p>
            <p className="text-xs text-blue-200 mt-2">En inventario activo</p>
          </div>
        </div>

        {/* Card 2: Total Units */}
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-5 rounded-2xl shadow-lg shadow-emerald-200 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-20">
            <MapPinIcon className="w-16 h-16" />
          </div>
          <div>
            <p className="text-emerald-100 text-sm font-medium mb-1">Unidades Totales</p>
            <p className="text-3xl font-bold tracking-tight">{totalQuantity.toLocaleString()}</p>
            <p className="text-xs text-emerald-200 mt-2">Piezas individuales</p>
          </div>
        </div>

        {/* Card 3: Alerts */}
        <div className="bg-gradient-to-br from-red-500 to-rose-600 p-5 rounded-2xl shadow-lg shadow-red-200 text-white relative overflow-hidden">
           <div className="absolute top-0 right-0 p-4 opacity-20">
            <AlertTriangleIcon className="w-16 h-16" />
           </div>
           <div>
            <p className="text-red-100 text-sm font-medium mb-1">Stock Bajo / Agotado</p>
            <p className="text-3xl font-bold tracking-tight">{lowStockCount}</p>
            <p className="text-xs text-red-200 mt-2">Requieren atención</p>
           </div>
        </div>

        {/* Card 4: Inventory Value */}
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 p-5 rounded-2xl shadow-lg shadow-indigo-200 text-white relative overflow-hidden">
           <div className="absolute top-0 right-0 p-4 opacity-20">
            <BrainCircuitIcon className="w-16 h-16" />
           </div>
           <div>
            <p className="text-indigo-100 text-sm font-medium mb-1">Valor Inventario</p>
            <p className="text-3xl font-bold tracking-tight">€{totalValue.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</p>
            <p className="text-xs text-indigo-200 mt-2">Valoración estimada</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Categories */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Top Categorías por Stock</h3>
          <div className="h-64">
             <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12, fill: '#64748b'}} interval={0} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                    cursor={{fill: '#f1f5f9'}}
                  />
                  <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
             </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Status Distribution */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Estado del Stock</h3>
          <div className="h-64 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-4 flex-wrap">
            {statusData.map((entry, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }}></div>
                <span className="text-xs text-slate-500 font-medium">{entry.name} ({entry.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;