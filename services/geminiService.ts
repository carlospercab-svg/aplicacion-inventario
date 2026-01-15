import { GoogleGenAI } from "@google/genai";
import { InventoryItem } from "../types";

const API_KEY = process.env.API_KEY || '';

// Initialize the client only if the key is available to avoid errors on load
const getAiClient = () => {
  if (!API_KEY) {
    console.warn("API Key missing. AI features will be disabled.");
    return null;
  }
  return new GoogleGenAI({ apiKey: API_KEY });
};

export const askInventoryAssistant = async (
  question: string,
  inventoryData: InventoryItem[]
): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "Error: No se ha configurado la API Key de Gemini.";

  const systemInstruction = `
    Eres un asistente experto en gestión de inventarios llamado "InventarioBot".
    Tu trabajo es ayudar a los trabajadores a encontrar items, analizar niveles de stock y sugerir acciones.
    
    Tienes acceso a los datos actuales del inventario en formato JSON.
    
    Campos importantes:
    - name: Descripción del artículo
    - quantity: Stock actual
    - notes: Observaciones (detalles importantes)
    - location: Ubicación
    
    Reglas:
    1. Responde de manera concisa y profesional en español.
    2. Si te preguntan por un artículo, indica su ubicación, cantidad y si hay observaciones relevantes.
    3. Si te piden un reporte, analiza los items con stock bajo (quantity < minQuantity).
    4. Usa formato Markdown para listas o negritas.
    
    Datos del Inventario Actual:
    ${JSON.stringify(inventoryData)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: question,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.3, // Low temperature for factual answers
      },
    });

    return response.text || "No pude generar una respuesta.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Lo siento, hubo un error al consultar al asistente inteligente. Por favor verifica tu conexión o la clave API.";
  }
};