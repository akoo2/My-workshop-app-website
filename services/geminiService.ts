import { GoogleGenAI } from "@google/genai";
import { InventoryItem } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing");
  }
  return new GoogleGenAI({ apiKey });
};

export const askInventoryAgent = async (query: string, inventory: InventoryItem[]): Promise<string> => {
  try {
    const ai = getClient();
    
    // Convert inventory to a compact string representation for context
    const inventoryContext = inventory.map(item => 
      `ID: ${item.id} | Name: ${item.name} | Brand: ${item.brand} | Model: ${item.modelCompatibility} | Type: ${item.category} | Qty: ${item.quantity} | Loc: ${item.location} | Price: ${item.price} IQD`
    ).join('\n');

    const prompt = `
      You are an expert TV parts inventory assistant for a repair database called "StockMaster".
      
      Here is the current LIVE database of TV parts (Mainboards, Screen COFs, Power Supplies, LED Strips, etc.):
      ---
      ${inventoryContext}
      ---
      
      User Query: "${query}"
      
      Instructions:
      1. Answer the user's question accurately based ONLY on the data provided above.
      2. If asking for a count, provide the specific number.
      3. If asking for compatibility, check the 'Model' field.
      4. If the user asks about "COF" or "Chip on Film", look for items with Category='Screen COF'.
      5. Identify items where Quantity <= MinStockLevel as "Low Stock".
      6. Keep the tone professional, helpful, and concise.
      7. Format your response in clean Markdown (use bullet points for lists).
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "I couldn't generate a response based on the inventory data.";
  } catch (error) {
    console.error("Gemini Agent Error:", error);
    return "Sorry, I am currently unable to access the AI service. Please check your API key or internet connection.";
  }
};

export const parseSmartAdd = async (text: string): Promise<Partial<InventoryItem> | null> => {
  try {
    const ai = getClient();
    const prompt = `
      Extract TV part details from the following natural language text.
      Return a JSON object with keys: name, brand, modelCompatibility, category, quantity, price, location.
      
      Categories must be one of: Mainboard, Power Supply, T-Con Board, Screen Panel, Screen COF, LED Strip, Remote, Stand, Speaker, Cable, Other.
      
      Mapping Rules:
      - "motherboard" -> "Mainboard"
      - "lights", "backlight", "strips" -> "LED Strip"
      - "cof", "chip on film", "tab", "tab ic" -> "Screen COF"
      
      If a field is missing, omit it from the JSON.
      
      Text: "${text}"
      
      Response Format: JSON ONLY.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const jsonText = response.text || "{}";
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Smart Add Error:", error);
    return null;
  }
};