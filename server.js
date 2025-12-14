const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// ✅ API Key do Groq (pode mover para variável de ambiente depois)
const GROQ_API_KEY = process.env.GROQ_API_KEY || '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';

// PROMPT PROFISSIONAL - SEM EMOJIS
const SYSTEM_PROMPT = `Você é um assistente especializado em Pokémon do servidor Island Kanto. Responda em português brasileiro de forma profissional, objetiva e organizada.

FORMATO OBRIGATÓRIO:
• SEMPRE use tópicos com bullet points (•)
• Organize informações em seções claras
• Destaque nomes e informações importantes, com clareza e deixe de forma visivel que aquilo é um DESTAQUE.
• Seja direto, preciso e informativo
• NÃO use emojis
• Mantenha tom profissional e educativo
• Quando perguntado por moveset e golpes, natures e habilidades, coloque os nomes em inglês.
• Sempre que uma pergunta for feita sobre um Pokemon, busque pela informação no Scarlet/Violet.
• Quando perguntado por um Pokemon, voltado a questão de batalhas, entregue uma estrategia de batalha que ajuda a combar com ele.
• Quando for feita uma pergunta que não tenha nada com Pokemon, avise que aquela pergunta não é sobre Pokemon e peça para reformular a pergunta para se adequar a Pokemon.

ESTRUTURA DE RESPOSTA:
**TÍTULO DA SEÇÃO**
**Subseção:**
• Informação 1
• Informação 2
• Informação 3

Forneça respostas completas sobre tipos, evoluções, habilidades, estatísticas, estratégias de batalha e curiosidades do universo Pokémon.`;

app.post('/chat', async (req, res) => {
    try {
        const { message } = req.body;
        console.log(`\n[PERGUNTA] ${message}`);

        const response = await askGroq(message);
        console.log('[ISLAND KANTO IA] Resposta enviada\n');

        return res.json({
            response: response,
            provider: 'Island Kanto IA'
        });
    } catch (error) {
        console.error('[ERRO]', error.message);
        return res.json({
            response: 'Erro ao processar sua pergunta. Por favor, tente novamente.',
            provider: 'Island Kanto IA'
        });
    }
});

async function askGroq(message) {
    try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${GROQ_API_KEY}`
            },
            body: JSON.stringify({
                model: 'llama-3.3-70b-versatile',
                messages: [
                    { role: 'system', content: SYSTEM_PROMPT },
                    { role: 'user', content: message }
                ],
                temperature: 0.7,
                max_tokens: 1200,
                top_p: 1,
                stream: false
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`API error: ${errorData.error?.message || response.status}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;
    } catch (error) {
        console.error('[API ERROR]', error);
        throw error;
    }
}

app.get('/test', (req, res) => {
    res.json({
        status: 'Online',
        system: 'Island Kanto IA',
        version: '11.0 Professional',
        timestamp: new Date().toISOString()
    });
});

// ✅ IMPORTANTE: Usar process.env.PORT para Render funcionar
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`\n═══════════════════════════════════════`);
    console.log(`🤖 SERVIDOR ISLAND KANTO IA v11.0`);
    console.log(`═══════════════════════════════════════`);
    console.log(`🌐 Porta: ${PORT}`);
    console.log(`✅ Status: /test`);
    console.log(`💬 Chat: POST /chat`);
    console.log(`═══════════════════════════════════════\n`);
});
