
import { InventoryItem, StockStatus, InventoryMovement, MovementType } from "../types";

// Versión del almacenamiento (cámbialo si necesitas forzar un reseteo de datos en los navegadores)
const STORAGE_KEY = 'inventory_app_data_v10';
const MOVEMENTS_KEY = 'inventory_app_movements_v10';

const now = () => new Date().toISOString();

// Helper function to calculate stock status
export const calculateStatus = (item: InventoryItem): StockStatus => {
  if (item.quantity <= 0) return StockStatus.OUT_OF_STOCK;
  if (item.quantity <= item.minQuantity) return StockStatus.LOW_STOCK;
  return StockStatus.IN_STOCK;
};

// Helper for status colors
export const getStatusColor = (status: StockStatus): string => {
  switch (status) {
    case StockStatus.IN_STOCK: return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case StockStatus.LOW_STOCK: return 'bg-amber-100 text-amber-800 border-amber-200';
    case StockStatus.OUT_OF_STOCK: return 'bg-red-100 text-red-800 border-red-200';
    default: return 'bg-slate-100 text-slate-800';
  }
};

// ==========================================
// ZONA DE DATOS (PEGAR AQUÍ)
// ==========================================

// 1. PEGA AQUÍ TU LISTA DE ARTÍCULOS (CATÁLOGO INICIAL)
// Borra los corchetes vacíos y pega tu lista completa
const INITIAL_DATA: InventoryItem[] = [
    // ... PEGAR EL CONTENIDO DE inventory_data_dump.txt (Parte 1: Items) AQUÍ ...
]; 

// 2. PEGA AQUÍ TUS MOVIMIENTOS HISTÓRICOS (ENTRADAS Y SALIDAS)
// Borra los corchetes vacíos y pega tu lista completa
const HISTORICAL_MOVEMENTS_RAW: { name: string, qty: number, type: 'IN' | 'OUT', date: string, notes?: string }[] = [
    // ... PEGAR EL CONTENIDO DE inventory_data_dump.txt (Parte 2: Movimientos) AQUÍ ...
];

// ==========================================
// FIN ZONA DE DATOS
// ==========================================


export const getInventory = (): InventoryItem[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }

    // --- LÓGICA DE INICIALIZACIÓN AUTOMÁTICA ---
    console.log("Inicializando base de datos con historial...");
    
    // Copia profunda del catálogo inicial
    let items = JSON.parse(JSON.stringify(INITIAL_DATA)); 
    let movements: InventoryMovement[] = [];

    // Ordenamos historial por fecha (antiguo -> nuevo) para calcular bien el stock
    const sortedHistory = [...HISTORICAL_MOVEMENTS_RAW].sort((a, b) => 
        new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    sortedHistory.forEach(rawMove => {
        // Buscamos el artículo (ignorando mayúsculas/espacios)
        const itemIndex = items.findIndex((i: InventoryItem) => 
            i.name.trim().toLowerCase() === rawMove.name.trim().toLowerCase()
        );

        let currentStockAfter = 0;
        let itemId = 'UNKNOWN';
        const movementType = rawMove.type || 'IN'; 

        if (itemIndex !== -1) {
            // Aplicar matemática al stock inicial
            if (movementType === 'IN') {
                items[itemIndex].quantity = (items[itemIndex].quantity || 0) + rawMove.qty;
            } else {
                items[itemIndex].quantity = (items[itemIndex].quantity || 0) - rawMove.qty;
                if (items[itemIndex].quantity < 0) items[itemIndex].quantity = 0; // Evitar negativos si se desea
            }
            
            items[itemIndex].lastUpdated = rawMove.date;
            currentStockAfter = items[itemIndex].quantity;
            itemId = items[itemIndex].id;
        }

        // Crear registro de movimiento
        movements.push({
            id: crypto.randomUUID(),
            itemId: itemId,
            itemName: rawMove.name,
            type: movementType,
            quantity: rawMove.qty,
            date: rawMove.date,
            notes: rawMove.notes ? rawMove.notes : 'Carga Histórica',
            requestedBy: 'Sistema',
            stockAfter: currentStockAfter
        });
    });

    // Invertimos para ver los más recientes primero en la lista
    movements.reverse();

    // Guardar en LocalStorage si hay datos
    if (items.length > 0) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        localStorage.setItem(MOVEMENTS_KEY, JSON.stringify(movements));
    }

    return items.length > 0 ? items : [];

  } catch (e) {
    console.error("Error loading inventory", e);
    return [];
  }
};

export const saveInventory = (items: InventoryItem[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    console.error("Error saving inventory", e);
  }
};

export const getMovements = (): InventoryMovement[] => {
  try {
    const stored = localStorage.getItem(MOVEMENTS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.error("Error loading movements", e);
    return [];
  }
};

export const registerMovement = (
  items: InventoryItem[],
  itemId: string,
  type: MovementType,
  quantity: number,
  notes: string = '',
  requestedBy: string = '' 
) => {
  const itemIndex = items.findIndex(i => i.id === itemId);
  if (itemIndex === -1) return null;

  const item = items[itemIndex];
  let newQuantity = item.quantity;

  if (type === 'IN') {
    newQuantity += quantity;
  } else {
    newQuantity -= quantity;
    if (newQuantity < 0) newQuantity = 0;
  }

  const updatedItem = { ...item, quantity: newQuantity, lastUpdated: now() };
  const updatedItems = [...items];
  updatedItems[itemIndex] = updatedItem;

  const movement: InventoryMovement = {
    id: crypto.randomUUID(),
    itemId: item.id,
    itemName: item.name,
    type,
    quantity,
    date: now(),
    notes,
    requestedBy,
    stockAfter: newQuantity
  };

  const currentMovements = getMovements();
  const updatedMovements = [movement, ...currentMovements];

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedItems));
    localStorage.setItem(MOVEMENTS_KEY, JSON.stringify(updatedMovements));
  } catch (e) {
    console.error("Error saving movement", e);
  }

  return { updatedItems, updatedMovements };
};
