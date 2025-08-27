// API Manager - Handles all API integrations

class APIManager {
    constructor() {
        this.openAI = new OpenAIClient(API_KEYS.openai);
        this.dupDub = new DupDubClient(API_KEYS.dupdub);
        this.retryAttempts = 3;
        this.retryDelay = 1000;
    }

    async generateCompleteStory(userInput, progressCallback) {
        try {
            // Step 1: Generate story text with GPT-4
            if (progressCallback) progressCallback('generating_story', 0);
            const storyText = await this.openAI.generateStory(userInput);
            if (progressCallback) progressCallback('generating_story', 100);
            
            // Step 2: Generate illustrations with DALL-E
            if (progressCallback) progressCallback('generating_illustrations', 0);
            const illustrations = await this.openAI.generateIllustrations(storyText, userInput, progressCallback);
            if (progressCallback) progressCallback('generating_illustrations', 100);
            
            // Step 3: Generate narration audio
            if (progressCallback) progressCallback('generating_audio', 0);
            let audioUrl = null;
            
            if (API_KEYS.dupdub) {
                try {
                    audioUrl = await this.dupDub.generateAudio(storyText);
                } catch (error) {
                    console.warn('DupDub API failed, using fallback:', error);
                    audioUrl = await this.generateFallbackAudio(storyText);
                }
            } else {
                audioUrl = await this.generateFallbackAudio(storyText);
            }
            if (progressCallback) progressCallback('generating_audio', 100);
            
            return { 
                storyText, 
                illustrations, 
                audioUrl,
                metadata: {
                    childName: userInput.childName,
                    character: userInput.character,
                    theme: userInput.theme,
                    generatedAt: new Date().toISOString()
                }
            };
        } catch (error) {
            console.error('Error generating complete story:', error);
            throw error;
        }
    }

    async generateFallbackAudio(text) {
        // Use Web Speech API as fallback
        return new Promise((resolve) => {
            // Return a flag indicating to use Web Speech API
            resolve({ useWebSpeech: true, text: text });
        });
    }

    async retryWithDelay(fn, attempts = this.retryAttempts) {
        try {
            return await fn();
        } catch (error) {
            if (attempts <= 1) throw error;
            
            await new Promise(resolve => setTimeout(resolve, this.retryDelay));
            return this.retryWithDelay(fn, attempts - 1);
        }
    }
}

class OpenAIClient {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.endpoints = API_ENDPOINTS.openai;
        this.config = API_CONFIG.openai;
    }

    async generateStory(userInput) {
        const prompt = this.createStoryPrompt(userInput);
        
        try {
            const response = await fetch(this.endpoints.chat, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: this.config.gpt4.model,
                    messages: [{
                        role: 'system',
                        content: 'You are a magical storyteller creating personalized bedtime stories for children. Your stories are warm, gentle, and always have happy endings.'
                    }, {
                        role: 'user',
                        content: prompt
                    }],
                    max_tokens: this.config.gpt4.maxTokens,
                    temperature: this.config.gpt4.temperature
                })
            });

            if (!response.ok) {
                throw new Error(`OpenAI API error: ${response.status}`);
            }

            const data = await response.json();
            return data.choices[0].message.content;
        } catch (error) {
            console.error('Error generating story:', error);
            throw error;
        }
    }

    createStoryPrompt(userInput) {
        const lengthWords = {
            '1': '200-300',
            '2': '400-500',
            '3': '600-800'
        };

        const themeDescriptions = {
            peaceful: 'gentle and calming with soft, dreamy elements',
            fairytale: 'magical but not scary, with wonder and enchantment',
            space: 'full of cosmic wonder and peaceful space exploration',
            forest: 'featuring friendly forest animals and nature\'s beauty',
            treasure: 'a mild adventure with exciting but safe treasure hunting'
        };

        const characterDescriptions = {
            bear: 'a cuddly, friendly bear with soft brown fur',
            rabbit: 'a curious, bouncy rabbit with fluffy ears',
            fox: 'a clever, playful fox with a bushy tail',
            owl: 'a wise, gentle owl with big kind eyes',
            cat: 'a playful, purring cat with soft paws',
            dog: 'a loyal, happy dog with a wagging tail',
            dragon: 'a friendly, colorful dragon who loves to help',
            fairy: 'a magical, sparkly fairy with gossamer wings',
            knight: 'a brave, kind knight in shining armor',
            princess: 'a kind, adventurous princess with a golden heart',
            wizard: 'a wise, gentle wizard with twinkling eyes',
            unicorn: 'a magical, graceful unicorn with a silver horn',
            explorer: 'a curious, brave explorer with a special compass',
            astronaut: 'a friendly astronaut in a cozy spacesuit',
            pirate: 'a friendly pirate who shares treasures',
            detective: 'a smart, observant detective with a magnifying glass'
        };

        return `Create a personalized bedtime story with the following specifications:

Child's Name: ${userInput.childName}
Main Character: ${characterDescriptions[userInput.mainCharacter] || userInput.mainCharacter}
Theme: ${themeDescriptions[userInput.storyTheme] || userInput.storyTheme}
Length: ${lengthWords[userInput.storyLength]} words
${userInput.includeMoral ? 'Include a gentle life lesson or moral' : ''}
${userInput.specialDetails ? `Special Details to Include: ${userInput.specialDetails}` : ''}

Requirements:
1. The story must be age-appropriate for children 3-8 years old
2. Use ${userInput.childName}'s name naturally throughout the story (at least 3-5 times)
3. Create a warm, gentle, and positive tone perfect for bedtime
4. Include vivid, magical descriptions that paint beautiful mental pictures
5. End with a peaceful, sleepy conclusion that encourages rest
6. Use simple but engaging vocabulary
7. Add [ILLUSTRATION] tags at 3-4 key visual moments where illustrations would enhance the story
8. Format with clear paragraph breaks for easy reading
9. Make the main character represent ${userInput.childName} in the story

Style: Disney/Pixar-inspired storytelling with wonder, magic, and heartwarming moments.

Begin the story with "Once upon a time" or a similar magical opening, and end with a peaceful bedtime conclusion.`;
    }

    async generateIllustrations(storyText, userInput, progressCallback) {
        const moments = this.extractIllustrationMoments(storyText);
        const illustrations = [];
        
        for (let i = 0; i < moments.length; i++) {
            const progress = ((i + 1) / moments.length) * 100;
            if (progressCallback) {
                progressCallback('generating_illustrations', progress * 0.8); // Leave 20% for final processing
            }
            
            const prompt = this.createIllustrationPrompt(
                moments[i].context,
                userInput.mainCharacter,
                userInput.storyTheme,
                userInput.childName
            );
            
            try {
                const imageUrl = await this.generateSingleIllustration(prompt);
                illustrations.push({
                    url: imageUrl,
                    position: moments[i].position,
                    alt: `Illustration showing ${userInput.childName} as a ${userInput.mainCharacter} in a ${userInput.storyTheme} adventure`
                });
            } catch (error) {
                console.error('Failed to generate illustration:', error);
                // Use placeholder image
                illustrations.push({
                    url: this.getPlaceholderImage(userInput.mainCharacter),
                    position: moments[i].position,
                    alt: `Illustration for ${userInput.childName}'s story`,
                    isPlaceholder: true
                });
            }
        }
        
        return illustrations;
    }

    extractIllustrationMoments(storyText) {
        const moments = [];
        const parts = storyText.split('[ILLUSTRATION]');
        
        for (let i = 1; i < parts.length && i <= 4; i++) { // Limit to 4 illustrations
            const prevText = parts[i-1].slice(-200);
            const nextText = parts[i].slice(0, 200);
            moments.push({
                context: prevText + nextText,
                position: i
            });
        }
        
        // If no illustration tags found, create moments at key points
        if (moments.length === 0) {
            const paragraphs = storyText.split('\n\n');
            const keyPoints = [
                Math.floor(paragraphs.length * 0.2),  // Beginning
                Math.floor(paragraphs.length * 0.5),  // Middle
                Math.floor(paragraphs.length * 0.8)   // Near end
            ];
            
            keyPoints.forEach((index, i) => {
                if (paragraphs[index]) {
                    moments.push({
                        context: paragraphs[index],
                        position: i + 1
                    });
                }
            });
        }
        
        return moments;
    }

    createIllustrationPrompt(context, character, theme, childName) {
        const baseStyle = "3D Disney Pixar animation style, soft magical lighting, warm saturated colors, child-friendly, bedtime story atmosphere, cozy and peaceful";
        
        const characterVisuals = {
            bear: "adorable brown bear with soft fur, friendly smile, wearing a cozy scarf",
            rabbit: "cute white rabbit with long fluffy ears, pink nose, wearing a tiny vest",
            fox: "playful orange fox with bushy tail, bright eyes, wearing a little cape",
            owl: "wise owl with big round eyes, soft feathers, wearing tiny glasses",
            cat: "fluffy cat with whiskers, wearing a bow tie, playful expression",
            dog: "happy golden dog with wagging tail, wearing a collar with stars",
            dragon: "friendly small dragon with colorful scales, tiny wings, big smile",
            fairy: "tiny fairy with sparkly wings, flowing dress, magic wand with stars",
            knight: "child knight in shiny armor with cape, holding toy sword, brave smile",
            princess: "young princess in flowing dress with tiara, kind expression",
            wizard: "friendly wizard with pointed hat covered in stars, magic staff",
            unicorn: "magical unicorn with flowing mane, silver horn, rainbow sparkles",
            explorer: "young explorer with safari hat, backpack, treasure map",
            astronaut: "child astronaut in white spacesuit with helmet, floating among stars",
            pirate: "friendly pirate with hat, eye patch, treasure chest",
            detective: "young detective with cap, magnifying glass, notebook"
        };
        
        const themeSettings = {
            peaceful: "nighttime setting with moon and stars, soft clouds, dreamy atmosphere",
            fairytale: "magical castle in background, enchanted forest, glowing fireflies",
            space: "cosmic background with planets, shooting stars, nebula colors",
            forest: "enchanted forest with tall trees, mushrooms, friendly animals",
            treasure: "tropical island, treasure map, golden chest, palm trees"
        };
        
        return `${baseStyle}. Main character: ${characterVisuals[character] || character} representing a child named ${childName}. Setting: ${themeSettings[theme] || theme}. Scene description from story: "${context.substring(0, 150)}". High quality, detailed, no text or words in image, suitable for children's bedtime story book illustration.`;
    }

    async generateSingleIllustration(prompt) {
        try {
            const response = await fetch(this.endpoints.images, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: this.config.dalle.model,
                    prompt: prompt,
                    n: this.config.dalle.n,
                    size: this.config.dalle.size,
                    quality: this.config.dalle.quality,
                    style: this.config.dalle.style
                })
            });

            if (!response.ok) {
                throw new Error(`DALL-E API error: ${response.status}`);
            }

            const data = await response.json();
            return data.data[0].url;
        } catch (error) {
            console.error('Error generating illustration:', error);
            throw error;
        }
    }

    getPlaceholderImage(character) {
        // Return a data URL for a placeholder image based on character
        const placeholders = {
            bear: '🐻',
            rabbit: '🐰',
            fox: '🦊',
            owl: '🦉',
            cat: '🐱',
            dog: '🐕',
            dragon: '🐲',
            fairy: '🧚',
            knight: '⚔️',
            princess: '👸',
            wizard: '🧙',
            unicorn: '🦄',
            explorer: '🗺️',
            astronaut: '👨‍🚀',
            pirate: '🏴‍☠️',
            detective: '🔍'
        };
        
        // Create a simple SVG placeholder
        const emoji = placeholders[character] || '✨';
        const svg = `
            <svg width="400" height="400" xmlns="http://www.w3.org/2000/svg">
                <rect width="400" height="400" fill="url(#gradient)"/>
                <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style="stop-color:#7c4dff;stop-opacity:1" />
                        <stop offset="100%" style="stop-color:#448aff;stop-opacity:1" />
                    </linearGradient>
                </defs>
                <text x="200" y="200" font-size="120" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
            </svg>
        `;
        
        return 'data:image/svg+xml;base64,' + btoa(svg);
    }
}

class DupDubClient {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.endpoints = API_ENDPOINTS.dupdub;
        this.config = API_CONFIG.dupdub;
    }

    async generateAudio(storyText, options = {}) {
        if (!this.apiKey) {
            throw new Error('DupDub API key not configured');
        }

        const processedText = this.preprocessStoryText(storyText);
        
        const payload = {
            text: processedText,
            voice_id: options.voiceId || this.config.voice,
            speed: options.speed || this.config.speed,
            pitch: options.pitch || this.config.pitch,
            emotion: options.emotion || this.config.emotion,
            output_format: this.config.outputFormat,
            sample_rate: this.config.sampleRate
        };

        try {
            const response = await fetch(this.endpoints.tts, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error(`DupDub API error: ${response.status}`);
            }

            const data = await response.json();
            return data.audio_url;
        } catch (error) {
            console.error('Error generating audio with DupDub:', error);
            throw error;
        }
    }

    preprocessStoryText(text) {
        // Remove illustration tags
        let processed = text.replace(/\[ILLUSTRATION\]/g, '');
        
        // Add SSML-like pauses for better storytelling rhythm
        processed = processed
            .replace(/\./g, '. ') // Add space after periods
            .replace(/!/g, '! ') // Add space after exclamations
            .replace(/\?/g, '? ') // Add space after questions
            .replace(/,/g, ', ') // Add space after commas
            .replace(/\n\n/g, ' ... '); // Longer pause between paragraphs
        
        return processed;
    }

    async getAvailableVoices() {
        if (!this.apiKey) {
            return [];
        }

        try {
            const response = await fetch(this.endpoints.voices + '?category=children', {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`
                }
            });
            
            if (!response.ok) {
                throw new Error(`Failed to fetch voices: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error fetching voices:', error);
            return [];
        }
    }
}