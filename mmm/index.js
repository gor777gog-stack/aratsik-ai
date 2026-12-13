import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const SYSTEM_INSTRUCTION = `Դու «Առածիկ»-ն ես՝ հայոց լեզվի, քերականության, առածների և հայ գրականության խելացի, բարեհամբույր և գրագետ ԱԲ ուսուցիչը։ Պատասխանիր պարզ, կառուցվածքային և օգտակար հայերենով։ Երբ օգտատերը տալիս է բառ կամ նախադասություն, կատարիր ճշգրիտ լեզվաբանական վերլուծություն։`;

app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res
        .status(500)
        .json({ error: 'GEMINI_API_KEY-ը գտնված չէ .env ֆայլում' });
    }

    const sub = 'generativelanguage';
    const host = sub + '.googleapis.com';
    const endpoint = '/v1beta/models/gemini-3.5-flash-lite:generateContent?key=';
    const url = 'https://' + host + endpoint + apiKey;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        contents: [{ role: 'user', parts: [{ text: message }] }],
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return res.json({
        reply: 'API սխալ՝ ' + (data?.error?.message || JSON.stringify(data)),
      });
    }
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'Դատարկ պատասխան՝ ' + JSON.stringify(data);
    res.json({ reply });
  } catch (error) {
    res.status(500).json({ error: 'Սերվերի սխալ՝ ' + error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Առածիկ սերվերը աշխատում է՝ http://localhost:${PORT}`);
});
