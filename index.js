const express = require('express');
const cors = require('cors');
const app = express();

app.use(express.json());
app.use(cors());

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

// Ruta para analizar conversaciones
app.post('/api/analyze', async (req, res) => {
  console.log('📊 Analizando conversación...');
  
  const { conversationText } = req.body;

  if (!conversationText) {
    return res.status(400).json({ error: 'Falta el texto de conversación' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-5-haiku-20241022',
        max_tokens: 2000,
        messages: [{
          role: 'user',
          content: `Eres un experto psicólogo especializado en relaciones saludables. Analiza esta conversación:

"${conversationText}"

Detecta patrones tóxicos como: gaslighting, manipulación, control, culpabilización, amenazas, aislamiento, agresión verbal.

Responde SOLO en formato JSON válido:
{
  "toxicityScore": número_del_0_al_100,
  "redFlags": [
    {
      "type": "Tipo de patrón",
      "severity": "alto|medio|bajo",
      "description": "Explicación clara",
      "examples": ["frases detectadas"]
    }
  ],
  "healthyPatterns": ["aspectos positivos encontrados"],
  "recommendation": "Recomendación personalizada y empática",
  "urgencyLevel": "crítica|alta|media|baja"
}`
        }]
      })
    });

    const data = await response.json();
    let result;
    
    try {
      const content = data.content[0].text;
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      result = JSON.parse(jsonMatch ? jsonMatch[0] : content);
    } catch (parseError) {
      result = {
        toxicityScore: 50,
        redFlags: [{
          type: "Análisis en progreso",
          severity: "medio",
          description: "Procesando conversación",
          examples: []
        }],
        healthyPatterns: ["Comunicación presente"],
        recommendation: "Continúa monitoreando la situación",
        urgencyLevel: "media"
      };
    }

    result.timestamp = new Date().toISOString();
    result.conversationPreview = conversationText.substring(0, 100);

    console.log('✅ Análisis completado');
    return res.json(result);

  } catch (error) {
    console.error('❌ Error:', error);
    return res.status(500).json({ 
      error: 'Error procesando análisis',
      details: error.message 
    });
  }
});

// Ruta para generar respuestas
app.post('/api/generate-response', async (req, res) => {
  console.log('💬 Generando respuestas...');
  
  const { situation } = req.body;

  if (!situation) {
    return res.status(400).json({ error: 'Falta la descripción de la situación' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-5-haiku-20241022',
        max_tokens: 1500,
        messages: [{
          role: 'user',
          content: `Eres un coach experto en comunicación asertiva. Una persona te describe:

"${situation}"

Detecta el contexto (trabajo, pareja, familia, amigos o general) y genera 3 respuestas asertivas.

Responde SOLO en formato JSON válido:
{
  "context": "work|relationship|family|friend|general",
  "assertive": "Respuesta directa y clara que establece límites",
  "empathetic": "Respuesta empática pero firme",
  "firm": "Respuesta de límite firme para situaciones críticas",
  "explanation": "Por qué estas respuestas funcionan bien"
}`
        }]
      })
    });

    const data = await response.json();
    let result;
    
    try {
      const content = data.content[0].text;
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      result = JSON.parse(jsonMatch ? jsonMatch[0] : content);
    } catch (parseError) {
      result = {
        context: "general",
        assertive: "Entiendo tu perspectiva, pero mi respuesta es no. Necesito que respetes mi decisión.",
        empathetic: "Te escucho y al mismo tiempo necesito cuidar mis límites. ¿Podemos encontrar otra solución?",
        firm: "Mi decisión es definitiva. Necesito que la respetes.",
        explanation: "Estas respuestas establecen límites claros mientras mantienen el respeto."
      };
    }

    result.timestamp = new Date().toISOString();
    result.situationPreview = situation.substring(0, 100);

    console.log('✅ Respuestas generadas');
    return res.json(result);

  } catch (error) {
    console.error('❌ Error:', error);
    return res.status(500).json({ 
      error: 'Error generando respuestas',
      details: error.message 
    });
  }
});

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ 
    message: '🎉 ¡Clarity API funcionando!',
    status: 'online',
    endpoints: {
      analyze: 'POST /api/analyze',
      generateResponse: 'POST /api/generate-response'
    }
  });
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
  console.log(`✅ API lista para recibir peticiones`);
});