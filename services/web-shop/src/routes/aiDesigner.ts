import { Router } from 'express';
import { config } from '../config';
import { getCartCount } from '../services/cartClient';
import { GeminiDesignResult, generateOutfitDesign } from '../services/geminiClient';

const router = Router();

const aiConfigured = (): boolean => Boolean(config.geminiApiKey);

router.get('/ai-outfit-designer', async (req, res, next) => {
    try {
        const sessionId = req.cookies?.sessionId;
        const cartCount = sessionId ? await getCartCount(sessionId) : 0;

        res.render('pages/ai-outfit-designer', {
            title: 'AI Outfit Designer — ascent',
            cartCount,
            currentPage: 'ai',
            result: null as GeminiDesignResult | null,
            error: '',
            prompt: '',
            aiConfigured: aiConfigured(),
        });
    } catch (err) {
        next(err);
    }
});

router.post('/ai-outfit-designer', async (req, res, next) => {
    try {
        const sessionId = req.cookies?.sessionId;
        const cartCount = sessionId ? await getCartCount(sessionId) : 0;
        const prompt = typeof req.body.prompt === 'string' ? req.body.prompt.trim() : '';

        if (!prompt) {
            res.render('pages/ai-outfit-designer', {
                title: 'AI Outfit Designer — ascent',
                cartCount,
                currentPage: 'ai',
                result: null,
                error: 'Enter a prompt to generate a concept.',
                prompt,
                aiConfigured: aiConfigured(),
            });
            return;
        }

        try {
            const result = await generateOutfitDesign(prompt);

            res.render('pages/ai-outfit-designer', {
                title: 'AI Outfit Designer — ascent',
                cartCount,
                currentPage: 'ai',
                result,
                error: '',
                prompt,
                aiConfigured: aiConfigured(),
            });
        } catch (error) {
            res.render('pages/ai-outfit-designer', {
                title: 'AI Outfit Designer — ascent',
                cartCount,
                currentPage: 'ai',
                result: null,
                error: error instanceof Error ? error.message : 'Unable to generate a concept right now.',
                prompt,
                aiConfigured: aiConfigured(),
            });
        }
    } catch (err) {
        next(err);
    }
});

export default router;
