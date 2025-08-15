//import labrary yg dibutuhkan
import 'dotenv/config';
import express, { application } from 'express';
import cors from 'cors';   
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';   
import path from 'path';


//tambahan setup untuk import style
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

//masukan express ke variable app
const app = express();

//akses genai dengan api  dari key env lalu dialiskan ke variable
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

//masukan gemini 2.5 ke model genai
const GEMINI_MODEL = "gemini-2.5-flash";


//menggunakan libarary cors
app.use(cors());

//menggunakan express js json  
app.use(express.json());

//tamabhan untuk midleware express static frontend
app.use(express.static(path.join(__dirname, 'public')));

//seting port
const PORT = 3000;
//nulis di console sebagai status dia running
app.listen(PORT, () => console.log(`Server is running on http://localhost:${PORT}`));

// fungsi pengecekan isi response dari gemini sdk
function extractText(resp) {
    try {
        const text =
            resp?.response?.candidates?.[0]?.content?.parts?.[0]?.text ??
            resp?.candidates?.[0]?.content?.parts?.[0]?.text ??
            resp?.response?.candidates?.[0]?.content?.text;

        return text ?? JSON.stringify(resp, null, 2);
    } catch (err) {
        console.log("Error extracting text:", err);
        return JSON.stringify(resp, null, 2);
    }
}

app.post('/api/chat', async (req, res) => {
    try {
        const { messages } = req.body;
        if(!Array.isArray(messages)) throw new Error("Messages must be an array");
        const contents = messages.map(msg => ({
            role: msg.role,
            parts: [{text: msg.content}]
        }));
        const resp = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents
        });
        res.json({ result: extractText(resp)});
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});