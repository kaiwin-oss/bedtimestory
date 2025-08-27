// UI Controller Module - Manages user interface interactions

class UIController {
    constructor() {
        this.currentView = 'form';
        this.isGenerating = false;
        this.elements = {};
        this.animations = new AnimationController();
        this.init();
    }

    init() {
        this.cacheElements();
        this.attachEventListeners();
        this.setupFormValidation();
        this.initializeSliders();
    }

    cacheElements() {
        // Main sections
        this.elements.loadingScreen = document.getElementById('loadingScreen');
        this.elements.apiSetupModal = document.getElementById('apiSetupModal');
        this.elements.app = document.getElementById('app');
        this.elements.storyForm = document.getElementById('storyForm');
        this.elements.storyDisplay = document.getElementById('storyDisplay');
        this.elements.generationProgress = document.getElementById('generationProgress');
        
        // Form elements
        this.elements.storyGeneratorForm = document.getElementById('storyGeneratorForm');
        this.elements.childNameInput = document.getElementById('childName');
        this.elements.mainCharacterSelect = document.getElementById('mainCharacter');
        this.elements.storyLengthSlider = document.getElementById('storyLength');
        this.elements.lengthDisplay = document.getElementById('lengthDisplay');
        
        // API setup elements
        this.elements.openaiKeyInput = document.getElementById('openaiKey');
        this.elements.dupdubKeyInput = document.getElementById('dupdubKey');
        this.elements.saveApiKeysBtn = document.getElementById('saveApiKeys');
        
        // Story display elements
        this.elements.storyContent = document.getElementById('storyContent');
        this.elements.storyTitle = document.getElementById('storyTitle');
        this.elements.audioControls = document.getElementById('audioControls');
        
        // Buttons
        this.elements.backToFormBtn = document.getElementById('backToForm');
        this.elements.saveStoryBtn = document.getElementById('saveStoryBtn');
        this.elements.regenerateBtn = document.getElementById('regenerateBtn');
        this.elements.newStoryBtn = document.getElementById('newStoryBtn');
        this.elements.settingsBtn = document.getElementById('settingsBtn');
    }

    attachEventListeners() {
        // Form submission
        if (this.elements.storyGeneratorForm) {
            this.elements.storyGeneratorForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleStoryGeneration();
            });
        }

        // API setup
        if (this.elements.saveApiKeysBtn) {
            this.elements.saveApiKeysBtn.addEventListener('click', () => {
                this.handleApiKeysSave();
            });
        }

        // Navigation buttons
        if (this.elements.backToFormBtn) {
            this.elements.backToFormBtn.addEventListener('click', () => {
                this.showFormView();
            });
        }

        if (this.elements.newStoryBtn) {
            this.elements.newStoryBtn.addEventListener('click', () => {
                this.showFormView();
            });
        }

        if (this.elements.regenerateBtn) {
            this.elements.regenerateBtn.addEventListener('click', () => {
                this.handleStoryRegeneration();
            });
        }

        if (this.elements.saveStoryBtn) {
            this.elements.saveStoryBtn.addEventListener('click', () => {
                this.handleStorySave();
            });
        }

        if (this.elements.settingsBtn) {
            this.elements.settingsBtn.addEventListener('click', () => {
                this.showApiSetupModal();
            });
        }

        // Length slider
        if (this.elements.storyLengthSlider) {
            this.elements.storyLengthSlider.addEventListener('input', (e) => {
                this.updateLengthDisplay(e.target.value);
            });
        }

        // Character preview
        if (this.elements.mainCharacterSelect) {
            this.elements.mainCharacterSelect.addEventListener('change', (e) => {
                this.showCharacterPreview(e.target.value);
            });
        }
    }

    setupFormValidation() {
        // Real-time validation for child's name
        if (this.elements.childNameInput) {
            this.elements.childNameInput.addEventListener('input', (e) => {
                const value = e.target.value.trim();
                if (value.length < 2) {
                    this.showFieldError(e.target, 'Name must be at least 2 characters');
                } else if (!/^[a-zA-Z\s]+$/.test(value)) {
                    this.showFieldError(e.target, 'Please use only letters');
                } else {
                    this.clearFieldError(e.target);
                }
            });
        }
    }

    initializeSliders() {
        // Set initial slider value
        if (this.elements.storyLengthSlider) {
            this.updateLengthDisplay(this.elements.storyLengthSlider.value);
        }
    }

    updateLengthDisplay(value) {
        const lengths = {
            '1': 'Short (2-3 minutes)',
            '2': 'Medium (4-5 minutes)',
            '3': 'Long (6-8 minutes)'
        };
        
        if (this.elements.lengthDisplay) {
            this.elements.lengthDisplay.textContent = lengths[value] || lengths['2'];
        }
    }

    showCharacterPreview(character) {
        // Could show a small preview image or animation of the selected character
        console.log('Selected character:', character);
    }

    showFieldError(field, message) {
        field.classList.add('error');
        
        let errorElement = field.parentElement.querySelector('.field-error');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'field-error';
            field.parentElement.appendChild(errorElement);
        }
        
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }

    clearFieldError(field) {
        field.classList.remove('error');
        const errorElement = field.parentElement.querySelector('.field-error');
        if (errorElement) {
            errorElement.classList.remove('show');
            setTimeout(() => errorElement.remove(), 300);
        }
    }

    async handleApiKeysSave() {
        const openaiKey = this.elements.openaiKeyInput?.value.trim();
        const dupdubKey = this.elements.dupdubKeyInput?.value.trim();
        
        if (!openaiKey) {
            this.showNotification('Please enter your OpenAI API key', 'error');
            return;
        }
        
        // Show loading state
        this.setButtonLoading(this.elements.saveApiKeysBtn, true);
        
        try {
            // Validate OpenAI key
            const openaiValidation = await validateOpenAIKey(openaiKey);
            if (!openaiValidation.valid) {
                throw new Error(openaiValidation.error || 'Invalid OpenAI API key');
            }
            
            // Validate DupDub key if provided
            if (dupdubKey) {
                const dupdubValidation = await validateDupDubKey(dupdubKey);
                if (!dupdubValidation.valid && !dupdubValidation.warning) {
                    throw new Error(dupdubValidation.error || 'Invalid DupDub API key');
                }
            }
            
            // Save keys
            saveApiKeys(openaiKey, dupdubKey);
            
            // Hide modal and show app
            this.hideApiSetupModal();
            this.showApp();
            
            this.showNotification('API keys saved successfully!', 'success');
        } catch (error) {
            this.showNotification(error.message, 'error');
        } finally {
            this.setButtonLoading(this.elements.saveApiKeysBtn, false);
        }
    }

    async handleStoryGeneration() {
        if (this.isGenerating) return;
        
        try {
            // Validate form
            const formData = new FormData(this.elements.storyGeneratorForm);
            const storyConfig = window.storyGenerator.getStoryConfiguration(formData);
            
            // Show generation progress
            this.showGenerationProgress();
            this.isGenerating = true;
            
            // Generate story
            const story = await window.apiManager.generateCompleteStory(
                storyConfig,
                (step, progress) => this.updateGenerationProgress(step, progress)
            );
            
            // Save current story
            window.storyGenerator.currentStory = story;
            window.storyGenerator.saveToHistory(story);
            
            // Display story
            await this.displayStory(story);
            
        } catch (error) {
            console.error('Error generating story:', error);
            this.showNotification('Failed to generate story. Please try again.', 'error');
        } finally {
            this.isGenerating = false;
            this.hideGenerationProgress();
        }
    }

    async handleStoryRegeneration() {
        // Re-submit the form with the same data
        this.handleStoryGeneration();
    }

    handleStorySave() {
        const story = window.storyGenerator.currentStory;
        if (story) {
            window.storyGenerator.exportAsTextFile(story);
            this.showNotification('Story saved successfully!', 'success');
        }
    }

    async displayStory(story) {
        // Set story title
        const title = window.storyGenerator.generateStoryTitle(story.metadata);
        if (this.elements.storyTitle) {
            this.elements.storyTitle.textContent = title;
        }
        
        // Format and display story content
        const formattedContent = window.storyGenerator.formatStoryForDisplay(
            story.storyText,
            story.illustrations
        );
        
        if (this.elements.storyContent) {
            this.elements.storyContent.innerHTML = formattedContent;
        }
        
        // Initialize audio player
        if (story.audioUrl) {
            await this.initializeAudioPlayer(story.audioUrl, story.storyText);
        }
        
        // Show story view
        this.showStoryView();
        
        // Animate story appearance
        this.animations.animateStoryReveal();
    }

    async initializeAudioPlayer(audioUrl, storyText) {
        try {
            const audioPlayer = new BedtimeAudioPlayer();
            await audioPlayer.initialize(audioUrl, storyText);
            
            // Store player reference for cleanup
            window.currentAudioPlayer = audioPlayer;
            
            // Show audio controls
            if (this.elements.audioControls) {
                this.elements.audioControls.classList.remove('hidden');
            }
        } catch (error) {
            console.error('Error initializing audio player:', error);
            // Hide audio controls if initialization fails
            if (this.elements.audioControls) {
                this.elements.audioControls.classList.add('hidden');
            }
        }
    }

    showGenerationProgress() {
        if (this.elements.generationProgress) {
            this.elements.generationProgress.classList.remove('hidden');
        }
    }

    hideGenerationProgress() {
        if (this.elements.generationProgress) {
            this.elements.generationProgress.classList.add('hidden');
        }
        
        // Reset progress steps
        document.querySelectorAll('.progress-step').forEach(step => {
            step.classList.remove('active', 'completed');
        });
    }

    updateGenerationProgress(step, progress) {
        const stepElements = {
            'generating_story': document.getElementById('step1'),
            'generating_illustrations': document.getElementById('step2'),
            'generating_audio': document.getElementById('step3')
        };
        
        const currentStepElement = stepElements[step];
        if (!currentStepElement) return;
        
        // Update step status
        if (progress === 0) {
            currentStepElement.classList.add('active');
        } else if (progress === 100) {
            currentStepElement.classList.remove('active');
            currentStepElement.classList.add('completed');
            const checkmark = currentStepElement.querySelector('.step-check');
            if (checkmark) {
                checkmark.classList.remove('hidden');
            }
        }
    }

    showFormView() {
        this.currentView = 'form';
        
        // Clean up audio player if exists
        if (window.currentAudioPlayer) {
            window.currentAudioPlayer.destroy();
            window.currentAudioPlayer = null;
        }
        
        // Show/hide sections
        if (this.elements.storyForm) {
            this.elements.storyForm.classList.remove('hidden');
        }
        if (this.elements.storyDisplay) {
            this.elements.storyDisplay.classList.add('hidden');
        }
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    showStoryView() {
        this.currentView = 'story';
        
        // Show/hide sections
        if (this.elements.storyForm) {
            this.elements.storyForm.classList.add('hidden');
        }
        if (this.elements.storyDisplay) {
            this.elements.storyDisplay.classList.remove('hidden');
        }
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    showApiSetupModal() {
        if (this.elements.apiSetupModal) {
            this.elements.apiSetupModal.classList.remove('hidden');
        }
    }

    hideApiSetupModal() {
        if (this.elements.apiSetupModal) {
            this.elements.apiSetupModal.classList.add('hidden');
        }
    }

    hideLoadingScreen() {
        if (this.elements.loadingScreen) {
            this.elements.loadingScreen.style.opacity = '0';
            setTimeout(() => {
                this.elements.loadingScreen.classList.add('hidden');
            }, 500);
        }
    }

    showApp() {
        if (this.elements.app) {
            this.elements.app.classList.remove('hidden');
        }
    }

    setButtonLoading(button, isLoading) {
        if (!button) return;
        
        if (isLoading) {
            button.disabled = true;
            button.dataset.originalText = button.innerHTML;
            button.innerHTML = '<span class="dots-loading"><span></span><span></span><span></span></span>';
        } else {
            button.disabled = false;
            if (button.dataset.originalText) {
                button.innerHTML = button.dataset.originalText;
            }
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${this.getNotificationIcon(type)}</span>
                <span class="notification-message">${message}</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 5000);
    }

    getNotificationIcon(type) {
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        return icons[type] || icons.info;
    }
}

// Animation Controller
class AnimationController {
    constructor() {
        this.animationQueue = [];
        this.isAnimating = false;
    }

    animateStoryReveal() {
        const paragraphs = document.querySelectorAll('.story-paragraph');
        const illustrations = document.querySelectorAll('.story-illustration');
        
        // Animate paragraphs
        paragraphs.forEach((paragraph, index) => {
            setTimeout(() => {
                paragraph.classList.add('fade-in', 'slide-in-up');
            }, index * 200);
        });
        
        // Animate illustrations
        illustrations.forEach((illustration, index) => {
            setTimeout(() => {
                illustration.classList.add('scale-in');
            }, (index + 1) * 500);
        });
    }

    animateCharacterPreview(character) {
        // Could add character-specific animations
        console.log('Animating character:', character);
    }

    createMagicParticles(container) {
        const particlesContainer = document.createElement('div');
        particlesContainer.className = 'magic-particles';
        
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 3 + 's';
            particle.style.animationDuration = (Math.random() * 3 + 2) + 's';
            particlesContainer.appendChild(particle);
        }
        
        container.appendChild(particlesContainer);
        
        // Remove after animation
        setTimeout(() => {
            particlesContainer.remove();
        }, 5000);
    }
}

// Theme Manager
class ThemeManager {
    constructor() {
        this.currentTheme = 'night';
        this.themes = {
            night: {
                primary: '#1a237e',
                secondary: '#7c4dff',
                background: '#0d1b2a'
            },
            sunset: {
                primary: '#ff6b35',
                secondary: '#f7931e',
                background: '#2d1b69'
            },
            forest: {
                primary: '#2e7d32',
                secondary: '#66bb6a',
                background: '#1b4332'
            }
        };
    }

    setTheme(themeName) {
        if (!this.themes[themeName]) return;
        
        const theme = this.themes[themeName];
        const root = document.documentElement;
        
        root.style.setProperty('--primary-navy', theme.primary);
        root.style.setProperty('--primary-purple', theme.secondary);
        root.style.setProperty('--bg-dark', theme.background);
        
        this.currentTheme = themeName;
        localStorage.setItem('bedtime_stories_theme', themeName);
    }

    loadSavedTheme() {
        const saved = localStorage.getItem('bedtime_stories_theme');
        if (saved && this.themes[saved]) {
            this.setTheme(saved);
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        UIController,
        AnimationController,
        ThemeManager
    };
}