// API Keys Configuration
// Users need to provide their own API keys

const API_KEYS = {
    openai: '',  // OpenAI API key for GPT-4 and DALL-E
    dupdub: ''   // DupDub API key for voice narration (optional)
};

// API Endpoints
const API_ENDPOINTS = {
    openai: {
        chat: 'https://api.openai.com/v1/chat/completions',
        images: 'https://api.openai.com/v1/images/generations'
    },
    dupdub: {
        base: 'https://api.dupdub.com/v1',
        tts: 'https://api.dupdub.com/v1/text-to-speech',
        voices: 'https://api.dupdub.com/v1/voices'
    }
};

// API Configuration
const API_CONFIG = {
    openai: {
        gpt4: {
            model: 'gpt-4',
            maxTokens: 1500,
            temperature: 0.8
        },
        dalle: {
            model: 'dall-e-3',
            size: '1024x1024',
            quality: 'standard',
            style: 'vivid',
            n: 1
        }
    },
    dupdub: {
        voice: 'child-friendly-narrator',
        speed: 0.9,
        pitch: 'medium-high',
        emotion: 'calm-storytelling',
        outputFormat: 'mp3',
        sampleRate: 44100
    }
};

// Local Storage Keys
const STORAGE_KEYS = {
    apiKeys: 'bedtime_stories_api_keys',
    stories: 'bedtime_stories_saved',
    preferences: 'bedtime_stories_preferences'
};

// Load API keys from localStorage if available
function loadApiKeys() {
    const savedKeys = localStorage.getItem(STORAGE_KEYS.apiKeys);
    if (savedKeys) {
        try {
            const keys = JSON.parse(savedKeys);
            API_KEYS.openai = keys.openai || '';
            API_KEYS.dupdub = keys.dupdub || '';
            return true;
        } catch (error) {
            console.error('Error loading API keys:', error);
            return false;
        }
    }
    return false;
}

// Save API keys to localStorage
function saveApiKeys(openaiKey, dupdubKey) {
    try {
        const keys = {
            openai: openaiKey,
            dupdub: dupdubKey
        };
        localStorage.setItem(STORAGE_KEYS.apiKeys, JSON.stringify(keys));
        API_KEYS.openai = openaiKey;
        API_KEYS.dupdub = dupdubKey;
        return true;
    } catch (error) {
        console.error('Error saving API keys:', error);
        return false;
    }
}

// Validate OpenAI API key
async function validateOpenAIKey(apiKey) {
    if (!apiKey || !apiKey.startsWith('sk-')) {
        return { valid: false, error: 'Invalid API key format' };
    }
    
    try {
        const response = await fetch(API_ENDPOINTS.openai.chat, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'gpt-3.5-turbo',
                messages: [{ role: 'user', content: 'test' }],
                max_tokens: 5
            })
        });
        
        if (response.status === 401) {
            return { valid: false, error: 'Invalid API key' };
        }
        
        if (response.status === 429) {
            return { valid: true, warning: 'Rate limit reached, but key is valid' };
        }
        
        if (response.ok) {
            return { valid: true };
        }
        
        return { valid: false, error: `API error: ${response.status}` };
    } catch (error) {
        return { valid: false, error: 'Network error. Please check your connection.' };
    }
}

// Validate DupDub API key
async function validateDupDubKey(apiKey) {
    if (!apiKey) {
        return { valid: true, warning: 'No DupDub key provided. Voice narration will use fallback.' };
    }
    
    try {
        const response = await fetch(API_ENDPOINTS.dupdub.voices + '?category=children', {
            headers: {
                'Authorization': `Bearer ${apiKey}`
            }
        });
        
        if (response.status === 401) {
            return { valid: false, error: 'Invalid DupDub API key' };
        }
        
        if (response.ok) {
            return { valid: true };
        }
        
        return { valid: false, error: `DupDub API error: ${response.status}` };
    } catch (error) {
        // DupDub might not be accessible, use fallback
        return { valid: true, warning: 'DupDub API not accessible. Will use fallback voice.' };
    }
}

// Check if API keys are configured
function hasApiKeys() {
    return API_KEYS.openai && API_KEYS.openai.length > 0;
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        API_KEYS,
        API_ENDPOINTS,
        API_CONFIG,
        STORAGE_KEYS,
        loadApiKeys,
        saveApiKeys,
        validateOpenAIKey,
        validateDupDubKey,
        hasApiKeys
    };
}