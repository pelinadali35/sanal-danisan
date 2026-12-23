import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

app.use(cors({
    origin: [
        'http://localhost:5173',
        'https://pelinadali35.github.io'
    ]
}));

app.use(express.json({ limit: '100kb' }));

app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        apiKeyConfigured: Boolean(process.env.GEMINI_API_KEY)
    });
});

app.post('/chat', async (req, res) => {
    try {
        const {
            clientRole,
            clientName,
            clientAge,
            clientStory,
            clientDescription,
            history,
            counselorMessage,
            currentTrustLevel
        } = req.body;

        const prompt = [
            'Sen psikolojik danismanlik egitimi icin kurgusal bir danisansin.',
            'Karakterin: ' + clientRole,
            'Adin: ' + clientName,
            'Yasin: ' + clientAge,
            'Hikayen: ' + clientStory,
            'Kisilik ozelliklerin: ' + clientDescription,
            'Turkce ve dogal konus.',
            'Ogrencinin soylediklerine dogrudan cevap ver.',
            'Konusma gecmisini dikkate al.',
            'Ayni cevaplari tekrarlama.',
            'Danisman rolune girme.',
            'Konusma gecmisi: ' + JSON.stringify(history),
            'Ogrencinin son mesaji: ' + counselorMessage
        ].join('\n');

        const response = await fetch(
            'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-goog-api-key': process.env.GEMINI_API_KEY
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [{ text: prompt }]
                        }
                    ]
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                error: data.error?.message || 'Gemini API hatasi'
            });
        }

        const reply = data.candidates?.[0]?.content?.parts
            ?.map(part => part.text || '').join('');

        if (!reply) {
            return res.status(502).json({
                error: 'Gemini cevap vermedi'
            });
        }

        res.json({
            text: reply,
            emotionTag: '',
            updatedTrustLevel: Math.max(0, Math.min(100,
                (currentTrustLevel ?? 50) +
                (/anlıyorum|dinliyorum|hissediyorsun|anlatmak/i.test(counselorMessage)
                    ? 5
                    : /abartma|saçmalama|sus\b/i.test(counselorMessage)
                        ? -5
                        : 0)
            ))

        });

    } catch (error) {
        res.status(500).json({
            error: 'Sunucu baglanti hatasi'
        });
    }
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, '0.0.0.0', () => {
    console.log('Gemini sunucusu hazir.');
});