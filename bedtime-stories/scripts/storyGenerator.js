// Story Generator Module - Handles story creation logic

class StoryGenerator {
    constructor() {
        this.currentStory = null;
        this.storyHistory = [];
        this.maxHistorySize = 10;
    }

    // Generate story configuration from form data
    getStoryConfiguration(formData) {
        const config = {
            childName: formData.get('childName').trim(),
            mainCharacter: formData.get('mainCharacter'),
            storyTheme: formData.get('storyTheme'),
            storyLength: formData.get('storyLength'),
            includeMoral: formData.get('includeMoral') === 'on',
            specialDetails: formData.get('specialDetails')?.trim() || ''
        };

        // Validate configuration
        if (!config.childName) {
            throw new Error('Please enter the child\'s name');
        }
        if (!config.mainCharacter) {
            throw new Error('Please select a main character');
        }

        return config;
    }

    // Format story text for display
    formatStoryForDisplay(storyText, illustrations) {
        // Remove [ILLUSTRATION] tags and split into paragraphs
        const paragraphs = storyText
            .replace(/\[ILLUSTRATION\]/g, '|||ILLUSTRATION|||')
            .split(/\n\n+/)
            .filter(p => p.trim());

        let formattedContent = '';
        let illustrationIndex = 0;

        paragraphs.forEach((paragraph, index) => {
            // Check if this paragraph should have an illustration
            if (paragraph.includes('|||ILLUSTRATION|||')) {
                paragraph = paragraph.replace(/\|\|\|ILLUSTRATION\|\|\|/g, '');
                
                // Add illustration if available
                if (illustrations && illustrations[illustrationIndex]) {
                    const illustration = illustrations[illustrationIndex];
                    formattedContent += `
                        <div class="story-illustration illustration-appear" data-illustration="${illustrationIndex}">
                            <img src="${illustration.url}" alt="${illustration.alt}" loading="lazy" />
                        </div>
                    `;
                    illustrationIndex++;
                }
            }

            // Add paragraph with reading highlight capability
            formattedContent += `
                <div class="story-paragraph" data-paragraph="${index}">
                    ${this.highlightChildName(paragraph)}
                </div>
            `;
        });

        return formattedContent;
    }

    // Highlight child's name in the story
    highlightChildName(text) {
        const childName = this.currentStory?.metadata?.childName;
        if (!childName) return text;

        // Create a regex to match the child's name (case-insensitive)
        const regex = new RegExp(`\\b${childName}\\b`, 'gi');
        return text.replace(regex, `<span class="child-name-highlight">${childName}</span>`);
    }

    // Save story to history
    saveToHistory(story) {
        this.storyHistory.unshift(story);
        if (this.storyHistory.length > this.maxHistorySize) {
            this.storyHistory.pop();
        }
        this.saveToLocalStorage();
    }

    // Save stories to localStorage
    saveToLocalStorage() {
        try {
            const storiesData = this.storyHistory.map(story => ({
                metadata: story.metadata,
                storyText: story.storyText.substring(0, 500) + '...', // Save preview only
                generatedAt: story.metadata.generatedAt
            }));
            localStorage.setItem(STORAGE_KEYS.stories, JSON.stringify(storiesData));
        } catch (error) {
            console.error('Error saving stories to localStorage:', error);
        }
    }

    // Load stories from localStorage
    loadFromLocalStorage() {
        try {
            const saved = localStorage.getItem(STORAGE_KEYS.stories);
            if (saved) {
                const stories = JSON.parse(saved);
                // Note: Full stories would need to be stored differently for complete retrieval
                return stories;
            }
        } catch (error) {
            console.error('Error loading stories from localStorage:', error);
        }
        return [];
    }

    // Get story title based on configuration
    generateStoryTitle(config) {
        const titles = {
            peaceful: [
                `${config.childName}'s Dreamy Adventure`,
                `Sweet Dreams for ${config.childName}`,
                `${config.childName} and the Moonlight Magic`
            ],
            fairytale: [
                `${config.childName}'s Magical Kingdom`,
                `The Enchanted Story of ${config.childName}`,
                `${config.childName} and the Fairy Tale Forest`
            ],
            space: [
                `${config.childName}'s Space Journey`,
                `Among the Stars with ${config.childName}`,
                `${config.childName}'s Cosmic Adventure`
            ],
            forest: [
                `${config.childName} and the Forest Friends`,
                `Adventures in the Whispering Woods`,
                `${config.childName}'s Nature Discovery`
            ],
            treasure: [
                `${config.childName}'s Treasure Hunt`,
                `The Secret Map of ${config.childName}`,
                `${config.childName} and the Hidden Gold`
            ]
        };

        const themeTitles = titles[config.storyTheme] || titles.peaceful;
        return themeTitles[Math.floor(Math.random() * themeTitles.length)];
    }

    // Create shareable story summary
    createShareableSummary(story) {
        const summary = {
            title: this.generateStoryTitle(story.metadata),
            preview: story.storyText.substring(0, 200) + '...',
            character: story.metadata.character,
            theme: story.metadata.theme,
            createdFor: story.metadata.childName,
            createdAt: new Date(story.metadata.generatedAt).toLocaleDateString()
        };

        return summary;
    }

    // Export story as text file
    exportAsTextFile(story) {
        const title = this.generateStoryTitle(story.metadata);
        const content = `${title}\n\nA Bedtime Story for ${story.metadata.childName}\n\n${story.storyText}\n\n---\nCreated with Bedtime Stories Generator\n${new Date().toLocaleDateString()}`;
        
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${story.metadata.childName}-bedtime-story.txt`;
        a.click();
        URL.revokeObjectURL(url);
    }

    // Validate story content for appropriateness
    validateStoryContent(storyText) {
        // Check for any inappropriate content (basic filter)
        const inappropriateWords = ['scary', 'death', 'kill', 'blood', 'monster', 'nightmare'];
        const lowerText = storyText.toLowerCase();
        
        for (const word of inappropriateWords) {
            if (lowerText.includes(word)) {
                console.warn(`Story contains potentially inappropriate word: ${word}`);
                // In production, you might want to regenerate or filter
            }
        }

        // Check story length
        const wordCount = storyText.split(/\s+/).length;
        if (wordCount < 100) {
            throw new Error('Story is too short. Please try generating again.');
        }
        if (wordCount > 1000) {
            console.warn('Story is longer than expected');
        }

        return true;
    }

    // Get reading time estimate
    getReadingTime(storyText) {
        const wordsPerMinute = 150; // Slow reading pace for bedtime
        const wordCount = storyText.split(/\s+/).length;
        const minutes = Math.ceil(wordCount / wordsPerMinute);
        return minutes;
    }

    // Process story for text-to-speech
    prepareForSpeech(storyText) {
        // Remove special characters and formatting
        let speechText = storyText
            .replace(/\[ILLUSTRATION\]/g, ' ')
            .replace(/\n\n+/g, '. ')
            .replace(/["""]/g, '"')
            .replace(/[''']/g, "'")
            .trim();

        return speechText;
    }
}

// Story Template Manager
class StoryTemplateManager {
    constructor() {
        this.templates = {
            peaceful: {
                opening: [
                    "As the stars began to twinkle in the evening sky",
                    "When the moon rose high above the sleepy town",
                    "In a cozy little corner of the world"
                ],
                ending: [
                    "drifted off to the sweetest of dreams",
                    "closed their eyes and smiled, ready for wonderful dreams",
                    "snuggled deep into bed, feeling warm and loved"
                ]
            },
            fairytale: {
                opening: [
                    "Once upon a time, in a magical kingdom far away",
                    "In a land where dreams come true",
                    "Beyond the rainbow, in a world of wonder"
                ],
                ending: [
                    "and they all lived happily ever after",
                    "knowing that magic was real and dreams do come true",
                    "with hearts full of joy and wonder"
                ]
            },
            space: {
                opening: [
                    "Among the twinkling stars and distant planets",
                    "In a galaxy filled with wonder and mystery",
                    "Aboard a special spaceship made of dreams"
                ],
                ending: [
                    "floating peacefully among the stars",
                    "with the universe singing a gentle lullaby",
                    "dreaming of cosmic adventures yet to come"
                ]
            },
            forest: {
                opening: [
                    "Deep in the whispering woods where magic lives",
                    "Where the trees tell stories and animals play",
                    "In a forest filled with friendly creatures"
                ],
                ending: [
                    "as the forest sang its gentle goodnight song",
                    "with all the woodland friends sleeping peacefully",
                    "listening to the soft rustle of leaves"
                ]
            },
            treasure: {
                opening: [
                    "On a mysterious island where X marks the spot",
                    "With a special map leading to hidden wonders",
                    "Following clues to an amazing discovery"
                ],
                ending: [
                    "knowing the greatest treasure was the adventure itself",
                    "with a heart full of exciting memories",
                    "dreaming of tomorrow's new adventures"
                ]
            }
        };
    }

    getTemplate(theme) {
        return this.templates[theme] || this.templates.peaceful;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        StoryGenerator,
        StoryTemplateManager
    };
}