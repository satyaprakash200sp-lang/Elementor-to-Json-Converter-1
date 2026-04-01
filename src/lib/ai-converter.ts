import { GoogleGenAI } from "@google/genai";

export const convertWithAI = async (html: string, css: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const prompt = `
    You are an expert web developer and Elementor page builder specialist.
    Convert the following HTML and CSS into a valid, production-ready Elementor JSON structure.
    
    Instructions:
    1. Map HTML tags to appropriate Elementor widgets (e.g., div -> container, h1 -> heading, p -> text-editor, img -> image, a -> button).
    2. Extract inline styles and the provided CSS, and map them to Elementor settings (e.g., background_color, text_color, typography_font_size, padding, margin).
    3. Ensure the output is a valid JSON object representing an Elementor template.
    4. Generate unique 7-character alphanumeric IDs for each element.
    5. The root structure must look like this:
       {
         "version": "0.4",
         "title": "AI Converted Template",
         "type": "container",
         "content": [ ... elements ... ]
       }
    
    HTML:
    ${html}
    
    CSS:
    ${css}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from AI");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("AI Conversion Error:", error);
    throw error;
  }
};
