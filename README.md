# AskBuana — Chatbot Edukasi Industri Plywood Indonesia

**Final Project — Hacktiv8: AI Productivity and AI API Integration for Developers**

AskBuana adalah chatbot AI berbasis Google Gemini yang berperan sebagai **asisten edukasi** untuk industri kayu Indonesia, dengan fokus utama pada **industri pabrik plywood (kayu lapis)**. Chatbot ini ditujukan untuk pelajar, mahasiswa, dan siapa pun yang ingin memahami proses produksi plywood, spesies kayu lokal, standar mutu, sertifikasi, hingga sisi keberlanjutan industri kayu.

---

## Use Case

**Education bot** dengan domain pengetahuan yang dipersempit ke satu industri spesifik. AskBuana dirancang untuk:

- Menjelaskan istilah teknis industri plywood dengan analogi sederhana (mis. veneer, core layer, hot press, glue spreader, log peeling).
- Memberikan informasi tentang spesies kayu yang umum dipakai di Indonesia (sengon, meranti, akasia, jabon, karet, dll.).
- Menjelaskan tahapan produksi plywood (debarking → peeling → drying → gluing → hot pressing → sanding → grading → finishing).
- Membahas standar mutu (SNI, JAS), klasifikasi grade, dan sertifikasi (SVLK, FSC, PEFC, V-Legal).
- Menjawab pertanyaan seputar pasar/ekspor plywood Indonesia, mesin pabrik, serta karier di industri kayu.

Jika user bertanya di luar topik tersebut, AskBuana akan **menolak halus dan mengarahkan kembali** ke topik yang relevan.

---

## Parameter Kreatif

Konfigurasi yang membuat AskBuana berbeda dari chatbot generik:

| Aspek | Pengaturan | Alasan |
|---|---|---|
| **Domain knowledge** | Industri kayu & plywood Indonesia | Persempit ruang lingkup agar jawaban dalam dan kontekstual |
| **Gaya bahasa** | Edukatif & ramah, Bahasa Indonesia | Cocok untuk pelajar/umum, gunakan analogi sederhana |
| **Off-topic behavior** | Tolak halus + arahkan ke topik | Konsistensi peran sebagai asisten edukasi terfokus |
| **`temperature`** | `0.7` | Cukup variatif untuk gaya ramah, tapi tetap konsisten faktual |
| **`topK`** | `40` | Memberi keberagaman istilah teknis |
| **`topP`** | `0.95` | Nucleus sampling memotong token "long tail" untuk mengurangi halusinasi |
| **Model** | `gemini-2.5-flash` | Cepat, hemat, kualitas memadai untuk Q&A edukasi |

System instruction lengkap dapat dilihat di [`index.js`](index.js).

---

## Fitur Frontend

- Tampilan **Warm Wood** — palet warna hangat (krem, coklat kayu, hijau hutan) yang menggambarkan identitas industri kayu.
- **Welcome message** otomatis saat halaman dibuka berisi sapaan AskBuana dan daftar topik yang bisa ditanyakan.
- **Render markdown** untuk balasan bot (bold, list, paragraf, code) menggunakan `marked` + sanitasi XSS lewat `DOMPurify`.
- **Timestamp** (`HH:MM`) di setiap bubble pesan.
- **Loading state** — bubble "Thinking..." muncul saat menunggu jawaban, lalu kontennya digantikan jawaban Gemini.
- **Conversation history** dikirim ke backend tiap request agar Gemini punya konteks antar-pertanyaan.
- **Error handling** ramah — bila request gagal, bubble berubah jadi "Failed to get response from server.".
- **Tombol & input** otomatis disable saat loading, fokus kembali ke input setelah jawaban tiba.

---

## Tech Stack

**Backend**
- [Node.js](https://nodejs.org/) + [Express 5](https://expressjs.com/)
- [`@google/genai`](https://www.npmjs.com/package/@google/genai) — SDK resmi Google Gemini
- [`dotenv`](https://www.npmjs.com/package/dotenv) — environment variables
- [`cors`](https://www.npmjs.com/package/cors)

**Frontend** (vanilla, tanpa framework)
- HTML5 + CSS3 (CSS variables untuk tema)
- JavaScript (ES Modules)
- [`marked`](https://marked.js.org/) + [`DOMPurify`](https://github.com/cure53/DOMPurify) via CDN — render markdown aman

---

## Setup & Menjalankan Project

### Prasyarat
- Node.js 18+ (disarankan 20+)
- Google Gemini API Key — dapatkan di [Google AI Studio](https://aistudio.google.com/app/apikey)

### Langkah

1. Clone repository:
   ```bash
   git clone https://github.com/Rizqihafidz/hacktiv8-final-project.git
   cd hacktiv8-final-project
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Salin file environment dan isi API key:
   ```bash
   cp .env.example .env
   ```
   Edit `.env`:
   ```
   GEMINI_API_KEY=your_api_key_here
   ```

4. Jalankan server:
   ```bash
   node index.js
   ```

5. Buka browser ke `http://localhost:3000`.

---

## Struktur Project

```
hacktiv8-final-project/
├── index.js              # Backend Express + Gemini API
├── package.json
├── .env.example          # Template environment variables
├── .gitignore
├── README.md
└── public/
    ├── index.html        # Layout AskBuana
    ├── style.css         # Tema Warm Wood
    └── script.js         # Logika chat, fetch, render markdown
```

---

## API Endpoint

### `POST /api/chat`

**Request body:**
```json
{
  "conversation": [
    { "role": "user",  "text": "Apa itu plywood?" },
    { "role": "model", "text": "Plywood adalah..." },
    { "role": "user",  "text": "Bagaimana proses peeling?" }
  ]
}
```

**Success response (200):**
```json
{ "result": "<jawaban dari Gemini>" }
```

**Error response (500):**
```json
{ "error": "<pesan error>" }
```

---

## Contoh Pertanyaan

- "Apa itu plywood dan bagaimana strukturnya?"
- "Spesies kayu apa saja yang umum dipakai pabrik plywood di Indonesia?"
- "Jelaskan tahap hot pressing dalam produksi plywood."
- "Apa perbedaan sertifikasi SVLK dan FSC?"
- "Bagaimana kondisi pasar ekspor plywood Indonesia saat ini?"

---

## Catatan Pengembang

- Backend memakai system instruction panjang untuk mengunci persona — perubahan persona dilakukan di `config.systemInstruction` pada [`index.js`](index.js).
- Conversation history di frontend di-trim setelah 20 turn (lihat `MAX_TURNS` di `public/script.js`) untuk menghemat token.
- Welcome message tidak ikut dikirim ke backend agar tidak memengaruhi konteks Gemini.
- `.env` ter-ignore lewat `.gitignore`; jangan commit API key.

---

## Lisensi

Project ini dibuat untuk tujuan pembelajaran sebagai Final Project Hacktiv8.
