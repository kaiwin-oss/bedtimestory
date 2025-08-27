// Image Generator Module - Handles DALL-E illustration generation

class ImageGenerator {
    constructor() {
        this.imageCache = new Map();
        this.maxCacheSize = 20;
        this.placeholderImages = this.initPlaceholderImages();
    }

    initPlaceholderImages() {
        // Create beautiful placeholder images for each character
        const characters = {
            bear: { emoji: '🐻', color1: '#8B4513', color2: '#D2691E' },
            rabbit: { emoji: '🐰', color1: '#FFB6C1', color2: '#FFC0CB' },
            fox: { emoji: '🦊', color1: '#FF6B35', color2: '#FF8C42' },
            owl: { emoji: '🦉', color1: '#8B7355', color2: '#A0826D' },
            cat: { emoji: '🐱', color1: '#FFA500', color2: '#FFB347' },
            dog: { emoji: '🐕', color1: '#DAA520', color2: '#F4A460' },
            dragon: { emoji: '🐲', color1: '#32CD32', color2: '#90EE90' },
            fairy: { emoji: '🧚', color1: '#FF69B4', color2: '#FFB6C1' },
            knight: { emoji: '⚔️', color1: '#C0C0C0', color2: '#D3D3D3' },
            princess: { emoji: '👸', color1: '#FFD700', color2: '#FFED4E' },
            wizard: { emoji: '🧙', color1: '#6A5ACD', color2: '#9370DB' },
            unicorn: { emoji: '🦄', color1: '#E6E6FA', color2: '#DDA0DD' },
            explorer: { emoji: '🗺️', color1: '#8B4513', color2: '#DEB887' },
            astronaut: { emoji: '👨‍🚀', color1: '#000080', color2: '#4169E1' },
            pirate: { emoji: '🏴‍☠️', color1: '#2F4F4F', color2: '#708090' },
            detective: { emoji: '🔍', color1: '#8B7D6B', color2: '#CDAA7D' }
        };

        const placeholders = {};
        
        for (const [key, data] of Object.entries(characters)) {
            placeholders[key] = this.createPlaceholderSVG(data.emoji, data.color1, data.color2);
        }
        
        return placeholders;
    }

    createPlaceholderSVG(emoji, color1, color2) {
        const svg = `
            <svg width="1024" height="1024" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style="stop-color:${color1};stop-opacity:1" />
                        <stop offset="100%" style="stop-color:${color2};stop-opacity:1" />
                    </linearGradient>
                    <radialGradient id="glowGradient">
                        <stop offset="0%" style="stop-color:#ffffff;stop-opacity:0.3" />
                        <stop offset="100%" style="stop-color:#ffffff;stop-opacity:0" />
                    </radialGradient>
                    <filter id="softGlow">
                        <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                        <feMerge>
                            <feMergeNode in="coloredBlur"/>
                            <feMergeNode in="SourceGraphic"/>
                        </feMerge>
                    </filter>
                </defs>
                
                <!-- Background -->
                <rect width="1024" height="1024" fill="url(#bgGradient)"/>
                
                <!-- Decorative circles -->
                <circle cx="200" cy="200" r="100" fill="url(#glowGradient)" opacity="0.5"/>
                <circle cx="824" cy="824" r="150" fill="url(#glowGradient)" opacity="0.3"/>
                <circle cx="900" cy="300" r="80" fill="url(#glowGradient)" opacity="0.4"/>
                <circle cx="150" cy="800" r="120" fill="url(#glowGradient)" opacity="0.35"/>
                
                <!-- Stars -->
                ${this.generateStars()}
                
                <!-- Central circle for emoji -->
                <circle cx="512" cy="512" r="300" fill="#ffffff" opacity="0.9" filter="url(#softGlow)"/>
                
                <!-- Emoji -->
                <text x="512" y="512" font-size="280" text-anchor="middle" dominant-baseline="middle" filter="url(#softGlow)">${emoji}</text>
                
                <!-- Magical sparkles -->
                ${this.generateSparkles()}
            </svg>
        `;
        
        return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
    }

    generateStars() {
        let stars = '';
        for (let i = 0; i < 20; i++) {
            const x = Math.random() * 1024;
            const y = Math.random() * 1024;
            const size = Math.random() * 3 + 1;
            const opacity = Math.random() * 0.5 + 0.3;
            stars += `<circle cx="${x}" cy="${y}" r="${size}" fill="#ffffff" opacity="${opacity}"/>`;
        }
        return stars;
    }

    generateSparkles() {
        const sparkles = ['✨', '⭐', '💫', '🌟'];
        let result = '';
        for (let i = 0; i < 8; i++) {
            const sparkle = sparkles[Math.floor(Math.random() * sparkles.length)];
            const x = 312 + Math.random() * 400;
            const y = 312 + Math.random() * 400;
            const size = Math.random() * 20 + 15;
            const opacity = Math.random() * 0.5 + 0.3;
            result += `<text x="${x}" y="${y}" font-size="${size}" opacity="${opacity}">${sparkle}</text>`;
        }
        return result;
    }

    async generateIllustration(prompt, cacheKey) {
        // Check cache first
        if (this.imageCache.has(cacheKey)) {
            return this.imageCache.get(cacheKey);
        }

        try {
            // This would be the actual DALL-E API call
            // For now, returning a placeholder
            const imageUrl = await this.callDALLEAPI(prompt);
            
            // Cache the result
            this.addToCache(cacheKey, imageUrl);
            
            return imageUrl;
        } catch (error) {
            console.error('Error generating illustration:', error);
            throw error;
        }
    }

    async callDALLEAPI(prompt) {
        // This is handled by the OpenAIClient in apiManager.js
        // This is just a placeholder for the module structure
        throw new Error('DALL-E API should be called through APIManager');
    }

    addToCache(key, url) {
        // Implement LRU cache
        if (this.imageCache.size >= this.maxCacheSize) {
            const firstKey = this.imageCache.keys().next().value;
            this.imageCache.delete(firstKey);
        }
        this.imageCache.set(key, url);
    }

    getPlaceholderImage(character) {
        return this.placeholderImages[character] || this.placeholderImages.bear;
    }

    createLoadingAnimation() {
        const svg = `
            <svg width="1024" height="1024" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <linearGradient id="loadingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style="stop-color:#7c4dff;stop-opacity:1">
                            <animate attributeName="stop-color" values="#7c4dff;#448aff;#7c4dff" dur="3s" repeatCount="indefinite" />
                        </stop>
                        <stop offset="100%" style="stop-color:#448aff;stop-opacity:1">
                            <animate attributeName="stop-color" values="#448aff;#7c4dff;#448aff" dur="3s" repeatCount="indefinite" />
                        </stop>
                    </linearGradient>
                </defs>
                
                <rect width="1024" height="1024" fill="url(#loadingGradient)"/>
                
                <g transform="translate(512, 512)">
                    <animateTransform
                        attributeName="transform"
                        attributeType="XML"
                        type="rotate"
                        from="0 0 0"
                        to="360 0 0"
                        dur="2s"
                        repeatCount="indefinite"/>
                    <text x="0" y="0" font-size="150" text-anchor="middle" dominant-baseline="middle" fill="white">✨</text>
                </g>
                
                <text x="512" y="700" font-size="40" text-anchor="middle" fill="white" opacity="0.8">Creating magic...</text>
            </svg>
        `;
        
        return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
    }

    async preloadImages(imageUrls) {
        const promises = imageUrls.map(url => {
            return new Promise((resolve, reject) => {
                const img = new Image();
                img.onload = () => resolve(url);
                img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
                img.src = url;
            });
        });

        try {
            await Promise.all(promises);
            return true;
        } catch (error) {
            console.error('Error preloading images:', error);
            return false;
        }
    }

    createImageElement(illustration, index) {
        const container = document.createElement('div');
        container.className = 'story-illustration illustration-appear';
        container.setAttribute('data-illustration', index);
        
        const img = document.createElement('img');
        img.src = illustration.url;
        img.alt = illustration.alt;
        img.loading = 'lazy';
        
        if (illustration.isPlaceholder) {
            img.className = 'placeholder-image';
        }
        
        // Add loading state
        img.addEventListener('load', () => {
            container.classList.add('loaded');
        });
        
        img.addEventListener('error', () => {
            // Fallback to placeholder on error
            const character = illustration.alt.match(/as a (\w+)/)?.[1] || 'bear';
            img.src = this.getPlaceholderImage(character);
            container.classList.add('placeholder');
        });
        
        container.appendChild(img);
        return container;
    }

    // Generate a collage of story illustrations for sharing
    async createStoryCollage(illustrations, storyTitle) {
        const canvas = document.createElement('canvas');
        canvas.width = 1200;
        canvas.height = 630; // Social media friendly dimensions
        const ctx = canvas.getContext('2d');
        
        // Background gradient
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, '#7c4dff');
        gradient.addColorStop(1, '#448aff');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Add title
        ctx.fillStyle = 'white';
        ctx.font = 'bold 48px Nunito';
        ctx.textAlign = 'center';
        ctx.fillText(storyTitle, canvas.width / 2, 100);
        
        // Add illustrations in a grid
        const imageSize = 200;
        const padding = 20;
        let x = padding;
        let y = 150;
        
        for (let i = 0; i < Math.min(illustrations.length, 4); i++) {
            try {
                const img = new Image();
                img.crossOrigin = 'anonymous';
                await new Promise((resolve, reject) => {
                    img.onload = resolve;
                    img.onerror = reject;
                    img.src = illustrations[i].url;
                });
                
                ctx.drawImage(img, x, y, imageSize, imageSize);
                x += imageSize + padding;
                if (x > canvas.width - imageSize) {
                    x = padding;
                    y += imageSize + padding;
                }
            } catch (error) {
                console.error('Error adding image to collage:', error);
            }
        }
        
        // Add watermark
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.font = '20px Nunito';
        ctx.textAlign = 'right';
        ctx.fillText('Created with Bedtime Stories', canvas.width - padding, canvas.height - padding);
        
        return canvas.toDataURL('image/png');
    }
}

// Lazy Loading Manager
class LazyLoadingManager {
    constructor() {
        this.observer = null;
        this.init();
    }

    init() {
        if ('IntersectionObserver' in window) {
            this.observer = new IntersectionObserver(
                (entries) => this.handleIntersection(entries),
                {
                    root: null,
                    rootMargin: '50px',
                    threshold: 0.01
                }
            );
        }
    }

    handleIntersection(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src && !img.src) {
                    img.src = img.dataset.src;
                    img.classList.add('loading');
                    
                    img.onload = () => {
                        img.classList.remove('loading');
                        img.classList.add('loaded');
                    };
                    
                    this.observer.unobserve(img);
                }
            }
        });
    }

    observe(element) {
        if (this.observer) {
            this.observer.observe(element);
        }
    }

    disconnect() {
        if (this.observer) {
            this.observer.disconnect();
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        ImageGenerator,
        LazyLoadingManager
    };
}