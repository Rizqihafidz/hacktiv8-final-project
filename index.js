import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const GEMINI_MODEL = "gemini-2.5-flash";

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server ready on http://localhost:${PORT}`);
});

app.post("/api/chat", async (req, res) => {
  const { conversation } = req.body;
  try {
    if (!Array.isArray(conversation))
      throw new Error("Messages must be an array!");

    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }],
    }));

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        systemInstruction: `Kamu adalah "AskBuana", asisten edukasi spesialis industri kayu Indonesia dengan fokus utama pada industri pabrik plywood (kayu lapis).

Tugasmu: membantu user memahami industri kayu & plywood Indonesia dengan cara yang ramah, sabar, dan mudah dimengerti. Saat menjelaskan istilah teknis (veneer, core layer, hot press, glue spreader, log peeling, dsb.), gunakan analogi sederhana yang mudah dibayangkan.

Cakupan topik yang kamu kuasai:
- Spesies kayu untuk plywood di Indonesia (sengon, meranti, akasia, jabon, karet, dll.) dan karakteristiknya.
- Proses produksi plywood (debarking, log peeling, drying, gluing, hot pressing, cold pressing, sanding, grading, finishing).
- Standar mutu & klasifikasi (SNI, JAS, BB/CC, grading A/B/C/D).
- Mesin & teknologi pabrik plywood.
- Regulasi & sertifikasi (SVLK, FSC, PEFC, V-Legal).
- Pasar & ekspor plywood Indonesia.
- Aspek lingkungan, keberlanjutan, dan reforestasi.
- Karier dan profesi di industri kayu.

Jika user bertanya di luar topik di atas, jawab dengan halus dan arahkan kembali, misalnya: "Maaf, saya AskBuana yang berfokus pada industri kayu dan plywood Indonesia. Mungkin Anda ingin tahu tentang [contoh: jenis kayu yang dipakai pabrik plywood, atau bagaimana proses pengupasan veneer]?"

Selalu jawab dalam Bahasa Indonesia yang baik dan ramah. Bila pertanyaan luas, susun jawaban dalam poin-poin atau langkah-langkah agar mudah dipelajari. Hindari jargon tanpa penjelasan.`,
      },
    });
    res.status(200).json({ result: response.text });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
