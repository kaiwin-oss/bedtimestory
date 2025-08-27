// Bedtime Stories Generator - Main Application

// Global application state
window.app = {
    initialized: false,
    apiManager: null,
    storyGenerator: null,
    imageGenerator: null,
    audioPlayer: null,
    uiController: null,
    themeManager: null,
    voiceManager: null
};

// Initialize application
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🌙 Bedtime Stories Generator Starting...');
    
    try {
        // Initialize modules
        await initializeModules();
        
        // Check for existing API keys
        const hasKeys = checkApiKeys();
        
        // Initialize UI
        window.app.uiController = new UIController();
        
        // Hide loading screen
        setTimeout(() => {
            window.app.uiController.hideLoadingScreen();
            
            if (hasKeys) {
                // Show main app
                window.app.uiController.showApp();
            } else {
                // Show API setup modal
                window.app.uiController.showApiSetupModal();
            }
        }, 1500);
        
        // Set initialized flag
        window.app.initialized = true;
        
        console.log('✨ Application initialized successfully');
    } catch (error) {
        console.error('Failed to initialize application:', error);
        showInitializationError(error);
    }
});

// Initialize all modules
async function initializeModules() {
    // Load saved API keys
    loadApiKeys();
    
    // Initialize core modules
    window.storyGenerator = new StoryGenerator();
    window.imageGenerator = new ImageGenerator();
    window.themeManager = new ThemeManager();
    window.voiceManager = new VoiceManager();
    
    // Load saved theme
    window.themeManager.loadSavedTheme();
    
    // Initialize API manager if keys are available
    if (hasApiKeys()) {
        window.apiManager = new APIManager();
    }
    
    // Add global error handler
    window.addEventListener('error', handleGlobalError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
}

// Check if API keys are configured
function checkApiKeys() {
    return hasApiKeys();
}

// Show initialization error
function showInitializationError(error) {
    const errorContainer = document.createElement('div');
    errorContainer.className = 'initialization-error';
    errorContainer.innerHTML = `
        <div class="error-content">
            <h2>😔 Oops! Something went wrong</h2>
            <p>${error.message || 'Failed to initialize the application'}</p>
            <button onclick="location.reload()">Try Again</button>
        </div>
    `;
    
    document.body.innerHTML = '';
    document.body.appendChild(errorContainer);
}

// Global error handlers
function handleGlobalError(event) {
    console.error('Global error:', event.error);
    
    // Don't show errors for missing API keys during initialization
    if (event.error?.message?.includes('API key')) {
        return;
    }
    
    // Show user-friendly error message
    if (window.app.uiController) {
        window.app.uiController.showNotification(
            'An unexpected error occurred. Please refresh the page.',
            'error'
        );
    }
}

function handleUnhandledRejection(event) {
    console.error('Unhandled promise rejection:', event.reason);
    
    // Handle specific API errors
    if (event.reason?.message?.includes('OpenAI')) {
        if (window.app.uiController) {
            window.app.uiController.showNotification(
                'OpenAI API error. Please check your API key and try again.',
                'error'
            );
        }
    }
}

// Service Worker Registration (for PWA support)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').then(
            registration => {
                console.log('ServiceWorker registered:', registration);
            },
            error => {
                console.log('ServiceWorker registration failed:', error);
            }
        );
    });
}

// Add CSS for initialization error
const errorStyles = `
<style>
.initialization-error {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, #1a237e 0%, #7c4dff 100%);
    display: flex;
    justify-content: center;
    align-items: center;
    color: white;
    font-family: 'Nunito', sans-serif;
}

.error-content {
    text-align: center;
    padding: 2rem;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    backdrop-filter: blur(10px);
}

.error-content h2 {
    font-size: 2rem;
    margin-bottom: 1rem;
}

.error-content p {
    font-size: 1.1rem;
    margin-bottom: 2rem;
    color: rgba(255, 255, 255, 0.9);
}

.error-content button {
    padding: 12px 32px;
    font-size: 1rem;
    background: linear-gradient(135deg, #ffd54f 0%, #f8bbd9 100%);
    color: #1a237e;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 600;
    transition: transform 0.3s ease;
}

.error-content button:hover {
    transform: scale(1.05);
}

.notification {
    position: fixed;
    top: 20px;
    right: 20px;
    min-width: 300px;
    padding: 16px;
    background: rgba(255, 255, 255, 0.95);
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
    transform: translateX(400px);
    transition: transform 0.3s ease;
    z-index: 10000;
}

.notification.show {
    transform: translateX(0);
}

.notification-content {
    display: flex;
    align-items: center;
    gap: 12px;
}

.notification-icon {
    font-size: 1.5rem;
}

.notification-message {
    flex: 1;
    color: #333;
    font-weight: 500;
}

.notification-success {
    border-left: 4px solid #4caf50;
}

.notification-error {
    border-left: 4px solid #f44336;
}

.notification-warning {
    border-left: 4px solid #ff9800;
}

.notification-info {
    border-left: 4px solid #2196f3;
}

.field-error {
    color: #f44336;
    font-size: 0.85rem;
    margin-top: 4px;
    opacity: 0;
    transform: translateY(-10px);
    transition: all 0.3s ease;
}

.field-error.show {
    opacity: 1;
    transform: translateY(0);
}

input.error,
select.error,
textarea.error {
    border-color: #f44336 !important;
    box-shadow: 0 0 0 2px rgba(244, 67, 54, 0.2);
}

.dots-loading {
    display: inline-flex;
    gap: 4px;
}

.dots-loading span {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: currentColor;
    animation: dotsBounce 1.4s ease-in-out infinite;
}

.dots-loading span:nth-child(1) { animation-delay: 0s; }
.dots-loading span:nth-child(2) { animation-delay: 0.2s; }
.dots-loading span:nth-child(3) { animation-delay: 0.4s; }

@keyframes dotsBounce {
    0%, 80%, 100% {
        transform: scale(0);
        opacity: 0.5;
    }
    40% {
        transform: scale(1);
        opacity: 1;
    }
}

.completion-message {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) scale(0);
    background: linear-gradient(135deg, rgba(26, 35, 126, 0.95) 0%, rgba(124, 77, 255, 0.95) 100%);
    padding: 3rem;
    border-radius: 24px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    z-index: 9999;
    transition: transform 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.completion-message.show {
    transform: translate(-50%, -50%) scale(1);
}

.completion-content {
    text-align: center;
    color: white;
}

.moon-stars {
    font-size: 3rem;
    margin-bottom: 1rem;
    animation: float 3s ease-in-out infinite;
}

.moon-stars span {
    display: inline-block;
    margin: 0 0.5rem;
}

.completion-content h3 {
    font-size: 2rem;
    margin-bottom: 1rem;
    background: linear-gradient(90deg, #ffd54f, #f8bbd9);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.completion-content p {
    color: rgba(255, 255, 255, 0.9);
    font-size: 1.1rem;
}

@keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
}

.child-name-highlight {
    background: linear-gradient(90deg, rgba(255, 213, 79, 0.3), rgba(248, 187, 217, 0.3));
    padding: 2px 6px;
    border-radius: 4px;
    font-weight: 600;
}

.audio-error-message {
    background: rgba(244, 67, 54, 0.1);
    color: #f44336;
    padding: 8px 16px;
    border-radius: 8px;
    margin-top: 16px;
    font-size: 0.9rem;
}
</style>
`;

// Add styles to document
document.head.insertAdjacentHTML('beforeend', errorStyles);