
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getGradingAdvice(taskTitle: string, taskDesc: string, submissionNote: string) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Kamu adalah asisten penilaian. Tugas berjudul "${taskTitle}" dengan deskripsi "${taskDesc}". Siswa mengirimkan tugas. Berikan saran nilai (0-100) dan masukan singkat yang membangun berdasarkan konteks ini.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Gagal mendapatkan saran otomatis.";
  }
}
