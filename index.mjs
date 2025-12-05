import express from "express";
import OpenAI from "openai";

// =========================
// CONFIGURACIÓN PRINCIPAL
// =========================

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // definida en Railway
});

// Tasa por defecto si el usuario no envía otra
const TASA_POR_DEFECTO = 450;

// Tablas de precios (USD)

// COD Mobile
const preciosCod = [
  { descripcion: "80 🪙", precio_usd: 1.50 },
  { descripcion: "420 🪙", precio_usd: 6.00 },
  { descripcion: "880 🪙", precio_usd: 12.00 },
  { descripcion: "2400 🪙", precio_usd: 28.00 },
  { descripcion: "5000 🪙", precio_usd: 55.00 },
  { descripcion: "10800 🪙", precio_usd: 110.00 }
];

// Free Fire
const preciosFreeFire = [
  { descripcion: "100 + 10 💎", precio_usd: 1.00 },
  { descripcion: "310 + 31 💎", precio_usd: 3.00 },
  { descripcion: "520 + 52 💎", precio_usd: 5.00 },
  { descripcion: "1060 + 106 💎", precio_usd: 10.00 },
  { descripcion: "2160 + 216 💎", precio_usd: 20.00 },
  { descripcion: "5600 + 560 💎", precio_usd: 50.00 }
];

const tarjetasFreeFire = [
  { descripcion: "Tarjeta Semanal 🎫", precio_usd: 3.00 },
  { descripcion: "Tarjeta Mensual 🎫", precio_usd: 11.50 }
];

// Roblox
const preciosRoblox = [
  { descripcion: "80 🤖", precio_usd: 1.50 },
  { descripcion: "400 + 100 🤖", precio_usd: 6.00 },
  { descripcion: "800 + 200 🤖", precio_usd: 12.00 },
  { descripcion: "1700 + 300 🤖", precio_usd: 22.90 },
  { descripcion: "4500 + 750 🤖", precio_usd: 55.00 },
  { descripcion: "10000 + 1000 🤖", precio_usd: 110.00 }
];

const premiumRoblox = [
  { descripcion: "Roblox Premium 🎫", precio_usd: 13.00 }
];

// Brawl Stars
const preciosBrawl = [
  { descripcion: "30 + 3 ⭐", precio_usd: 3.10 },
  { descripcion: "80 + 8 ⭐", precio_usd: 6.50 },
  { descripcion: "170 + 17 ⭐", precio_usd: 12.40 },
  { descripcion: "360 + 36 ⭐", precio_usd: 23.00 },
  { descripcion: "950 + 95 ⭐", precio_usd: 55.00 },
  { descripcion: "2000 + 200 ⭐", precio_usd: 110.00 }
];

const pasesBrawl = [
  { descripcion: "Brawl Pass 🎫", precio_usd: 9.50 },
  { descripcion: "Brawl Pass+ 🎫", precio_usd: 12.50 }
];

// =========================
// SYSTEM PROMPT
// =========================

function generarSystemPrompt(tasaBs) {
  const lista = (items) =>
    items.map((i) => `• ${i.descripcion} ⇒ ${i.precio_usd.toFixed(2)} USD`).join("\n");

  return `
Eres un asistente que vende recargas de juegos en bolívares.

TABLAS DE PRECIOS EN USD:

COD Mobile:
${lista(preciosCod)}

Free Fire (Diamantes):
${lista(preciosFreeFire)}

Free Fire (Tarjetas):
${lista(tarjetasFreeFire)}

Roblox:
${lista(preciosRoblox)}

Roblox Premium:
${lista(premiumRoblox)}

Brawl Stars:
${lista(preciosBrawl)}

Brawl Stars (Pases):
${lista(pasesBrawl)}

Tasa de conversión: ${tasaBs} Bs por 1 USD.

Reglas:
- Convierte todos los precios a Bs usando: precio_bs = precio_usd * tasa.
- Mantén emojis y formato limpio.
- No inventes precios.
- Responde siempre en español.
`;
}

// =========================
// FUNCIÓN PRINCIPAL
// =========================

async function responderOpenAI(mensaje, tasa) {
  const systemPrompt = generarSystemPrompt(tasa);

  const response = await client.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: mensaje }
    ]
  });

  return response.choices[0].message.content;
}

// =========================
// API EXPRESS
// =========================

const app = express();
app.use(express.json());

// Endpoint principal
app.post("/consulta", async (req, res) => {
  try {
    const { mensaje, tasa } = req.body;

    if (!mensaje) {
      return res.status(400).json({
        ok: false,
        error: "Debes enviar el campo 'mensaje'."
      });
    }

    const tasaBs = tasa || TASA_POR_DEFECTO;

    const respuesta = await responderOpenAI(mensaje, tasaBs);

    return res.json({
      ok: true,
      tasa_usada: tasaBs,
      respuesta: respuesta
    });

  } catch (err) {
    console.error("Error en /consulta:", err);
    res.status(500).json({
      ok: false,
      error: "Error interno en el servidor."
    });
  }
});

// Puerto asignado por Railway
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Servidor en ejecución en puerto", PORT);
});
