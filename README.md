# API de Precios para Recargas de Juegos

API REST construida con Node.js, Express y OpenAI.  
Convierte precios en USD a bolívares según una tasa establecida.

## 🚀 Endpoints

### POST /consulta

Envía un JSON como:

```json
{
  "mensaje": "Precio de 4500 diamantes de Free Fire",
  "tasa": 450
}
