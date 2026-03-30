import { config } from '../config';

export interface GeminiDesignResult {
    title: string;
    description: string;
    stylingSuggestions: string[];
    graphicIdea: string;
}

interface GeminiApiResponse {
    candidates?: Array<{
        content?: {
            parts?: Array<{
                text?: string;
            }>;
        };
    }>;
}

function extractJsonPayload(text: string): GeminiDesignResult {
    const parsed = JSON.parse(text) as Partial<GeminiDesignResult>;

    if (!parsed.title || !parsed.description || !Array.isArray(parsed.stylingSuggestions) || !parsed.graphicIdea) {
        throw new Error('Gemini returned an incomplete design payload');
    }

    return {
        title: parsed.title,
        description: parsed.description,
        stylingSuggestions: parsed.stylingSuggestions,
        graphicIdea: parsed.graphicIdea,
    };
}

export async function generateOutfitDesign(prompt: string): Promise<GeminiDesignResult> {
    if (!config.geminiApiKey) {
        throw new Error('Gemini integration is not configured. Set GEMINI_API_KEY to enable AI outfit design.');
    }

    const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${config.geminiModel}:generateContent?key=${config.geminiApiKey}`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [
                    {
                        parts: [
                            {
                                text: [
                                    'You are the creative director for a minimalist premium fashion studio.',
                                    'Generate a concise concept for a fashion outfit or garment design.',
                                    'Return valid JSON with keys: title, description, stylingSuggestions, graphicIdea.',
                                    'stylingSuggestions must be an array of exactly 3 short strings.',
                                    `User prompt: ${prompt}`,
                                ].join(' '),
                            },
                        ],
                    },
                ],
                generationConfig: {
                    temperature: 0.9,
                    responseMimeType: 'application/json',
                },
            }),
        }
    );

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Gemini request failed with ${response.status}: ${errorText}`);
    }

    const data = (await response.json()) as GeminiApiResponse;
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
        throw new Error('Gemini returned no content');
    }

    return extractJsonPayload(text);
}
