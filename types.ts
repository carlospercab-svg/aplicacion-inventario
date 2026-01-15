
export enum StockStatus {
  IN_STOCK = 'En Stock',
  LOW_STOCK = 'Stock Bajo',
  OUT_OF_STOCK = 'Agotado'
}

export interface InventoryItem {
  id: string;
  name: string;       // Descripción del Artículo
  category: string;   // Categoría (Internal helper for dashboard)
  quantity: number;   // Stock
  minQuantity: number; // Mínimo para alertas
  location: string;   // Ubicación
  price: number;      // Precio Unitario
  notes?: string;     // Observaciones (New field matching Excel)
  lastUpdated: string; // Fecha Última Actualización
}

export type MovementType = 'IN' | 'OUT';

export interface InventoryMovement {
  id: string;
  itemId: string;
  itemName: string; // Snapshot of name in case item is deleted
  type: MovementType;
  quantity: number;
  date: string;
  notes?: string;
  requestedBy?: string; // Nuevo campo: Persona que solicita/realiza el movimiento
  stockAfter?: number;  // Nuevo campo: Stock resultante tras el movimiento
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export type ViewMode = 'dashboard' | 'inventory' | 'assistant' | 'movements';
