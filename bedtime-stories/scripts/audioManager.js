// Audio Manager Module - Handles voice narration and audio playback

class BedtimeAudioPlayer {
    constructor() {
        this.audio = null;
        this.isPlaying = false;
        this.currentTime = 0;
        this.duration = 0;
        this.playbackRate = 0.9;
        this.volume = 0.8;
        this.paragraphTimings = [];
        this.currentParagraphIndex = -1;
        this.webSpeechSynth = window.speechSynthesis;
        this.webSpeechUtterance = null;
        this.usingWebSpeech = false;
    }

    async initialize(audioData, storyText) {
        try {
            if (audioData.useWebSpeech) {
                // Use Web Speech API as fallback
                this.initializeWebSpeech(audioData.text);
                this.usingWebSpeech = true;
            } else {
                // Use DupDub or other audio URL
                await this.initializeAudioElement(audioData);
                this.usingWebSpeech = false;
            }
            
            this.setupEventListeners();
            this.createControls();
            return true;
        } catch (error) {
            console.error('Error initializing audio player:', error);
            // Fallback to Web Speech API
            if (!this.usingWebSpeech && storyText) {
                this.initializeWebSpeech(storyText);
                this.usingWebSpeech = true;
                return true;
            }
            return false;
        }
    }

    async initializeAudioElement(audioUrl) {
        this.audio = new Audio(audioUrl);
        this.audio.playbackRate = this.playbackRate;
        this.audio.volume = this.volume;
        
        // Wait for metadata to load
        return new Promise((resolve, reject) => {
            this.audio.addEventListener('loadedmetadata', () => {
                this.duration = this.audio.duration;
                resolve();
            });
            
            this.audio.addEventListener('error', (e) => {
                console.error('Audio loading error:', e);
                reject(e);
            });
            
            // Start loading
            this.audio.load();
        });
    }

    initializeWebSpeech(text) {
        if (!this.webSpeechSynth) {
            throw new Error('Web Speech API not supported');
        }

        // Clean text for speech
        const cleanText = text
            .replace(/\[ILLUSTRATION\]/g, '')
            .replace(/["""]/g, '"')
            .replace(/[''']/g, "'");

        this.webSpeechUtterance = new SpeechSynthesisUtterance(cleanText);
        
        // Configure voice settings
        this.webSpeechUtterance.rate = this.playbackRate;
        this.webSpeechUtterance.pitch = 1.0;
        this.webSpeechUtterance.volume = this.volume;
        
        // Try to find a child-friendly voice
        const voices = this.webSpeechSynth.getVoices();
        const preferredVoices = voices.filter(voice => 
            voice.name.includes('Female') || 
            voice.name.includes('Samantha') || 
            voice.name.includes('Victoria') ||
            voice.name.includes('Karen')
        );
        
        if (preferredVoices.length > 0) {
            this.webSpeechUtterance.voice = preferredVoices[0];
        }
        
        // Estimate duration (rough estimate based on word count)
        const wordCount = cleanText.split(/\s+/).length;
        this.duration = (wordCount / 150) * 60; // 150 words per minute
    }

    setupEventListeners() {
        if (this.audio) {
            this.audio.addEventListener('timeupdate', () => {
                this.currentTime = this.audio.currentTime;
                this.updateProgressBar();
                this.highlightCurrentParagraph();
            });

            this.audio.addEventListener('ended', () => {
                this.onStoryComplete();
            });

            this.audio.addEventListener('play', () => {
                this.isPlaying = true;
                this.updatePlayButton();
            });

            this.audio.addEventListener('pause', () => {
                this.isPlaying = false;
                this.updatePlayButton();
            });
        } else if (this.webSpeechUtterance) {
            this.webSpeechUtterance.addEventListener('start', () => {
                this.isPlaying = true;
                this.updatePlayButton();
            });

            this.webSpeechUtterance.addEventListener('end', () => {
                this.isPlaying = false;
                this.updatePlayButton();
                this.onStoryComplete();
            });

            this.webSpeechUtterance.addEventListener('pause', () => {
                this.isPlaying = false;
                this.updatePlayButton();
            });

            this.webSpeechUtterance.addEventListener('resume', () => {
                this.isPlaying = true;
                this.updatePlayButton();
            });

            // Simulate time update for Web Speech
            if (this.usingWebSpeech) {
                this.startWebSpeechTimer();
            }
        }
    }

    startWebSpeechTimer() {
        let startTime = Date.now();
        this.webSpeechTimer = setInterval(() => {
            if (this.isPlaying) {
                this.currentTime = (Date.now() - startTime) / 1000;
                this.updateProgressBar();
                this.highlightCurrentParagraph();
            }
        }, 100);
    }

    createControls() {
        // Get control elements
        this.playPauseBtn = document.getElementById('playPauseBtn');
        this.progressBar = document.getElementById('progressFill');
        this.currentTimeElement = document.getElementById('currentTime');
        this.durationElement = document.getElementById('duration');
        this.speedSelect = document.getElementById('speedSelect');
        this.volumeBtn = document.getElementById('volumeBtn');
        
        // Set initial duration display
        if (this.durationElement) {
            this.durationElement.textContent = this.formatTime(this.duration);
        }
        
        // Add event listeners
        if (this.playPauseBtn) {
            this.playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        }
        
        if (this.speedSelect) {
            this.speedSelect.addEventListener('change', (e) => {
                this.setSpeed(parseFloat(e.target.value));
            });
        }
        
        if (this.volumeBtn) {
            this.volumeBtn.addEventListener('click', () => this.toggleMute());
        }
        
        // Progress bar click to seek
        const progressContainer = document.querySelector('.progress-bar');
        if (progressContainer) {
            progressContainer.addEventListener('click', (e) => {
                const rect = progressContainer.getBoundingClientRect();
                const percent = (e.clientX - rect.left) / rect.width;
                this.seek(percent * this.duration);
            });
        }
    }

    async play() {
        try {
            if (this.usingWebSpeech) {
                if (this.webSpeechSynth.paused) {
                    this.webSpeechSynth.resume();
                } else {
                    this.webSpeechSynth.speak(this.webSpeechUtterance);
                }
            } else if (this.audio) {
                await this.audio.play();
            }
            this.isPlaying = true;
            this.updatePlayButton();
        } catch (error) {
            console.error('Error playing audio:', error);
            // Show user-friendly error
            this.showPlaybackError();
        }
    }

    pause() {
        if (this.usingWebSpeech) {
            this.webSpeechSynth.pause();
        } else if (this.audio) {
            this.audio.pause();
        }
        this.isPlaying = false;
        this.updatePlayButton();
    }

    togglePlayPause() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }

    setSpeed(speed) {
        this.playbackRate = speed;
        
        if (this.audio) {
            this.audio.playbackRate = speed;
        } else if (this.webSpeechUtterance) {
            this.webSpeechUtterance.rate = speed;
            // If currently speaking, restart with new rate
            if (this.isPlaying) {
                this.webSpeechSynth.cancel();
                this.webSpeechSynth.speak(this.webSpeechUtterance);
            }
        }
    }

    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        
        if (this.audio) {
            this.audio.volume = this.volume;
        } else if (this.webSpeechUtterance) {
            this.webSpeechUtterance.volume = this.volume;
        }
        
        this.updateVolumeButton();
    }

    toggleMute() {
        if (this.volume > 0) {
            this.previousVolume = this.volume;
            this.setVolume(0);
        } else {
            this.setVolume(this.previousVolume || 0.8);
        }
    }

    seek(time) {
        if (this.audio) {
            this.audio.currentTime = time;
        }
        // Web Speech API doesn't support seeking
    }

    updateProgressBar() {
        if (this.progressBar && this.duration > 0) {
            const percent = (this.currentTime / this.duration) * 100;
            this.progressBar.style.width = percent + '%';
        }
        
        if (this.currentTimeElement) {
            this.currentTimeElement.textContent = this.formatTime(this.currentTime);
        }
    }

    updatePlayButton() {
        if (this.playPauseBtn) {
            const playIcon = this.playPauseBtn.querySelector('.play-icon');
            const pauseIcon = this.playPauseBtn.querySelector('.pause-icon');
            
            if (this.isPlaying) {
                playIcon?.classList.add('hidden');
                pauseIcon?.classList.remove('hidden');
            } else {
                playIcon?.classList.remove('hidden');
                pauseIcon?.classList.add('hidden');
            }
        }
    }

    updateVolumeButton() {
        if (this.volumeBtn) {
            this.volumeBtn.textContent = this.volume === 0 ? '🔇' : '🔊';
        }
    }

    highlightCurrentParagraph() {
        const paragraphs = document.querySelectorAll('.story-paragraph');
        if (paragraphs.length === 0) return;
        
        // Simple highlighting based on progress
        const progress = this.currentTime / this.duration;
        const targetIndex = Math.floor(progress * paragraphs.length);
        
        if (targetIndex !== this.currentParagraphIndex) {
            // Remove previous highlight
            paragraphs.forEach(p => p.classList.remove('highlighted'));
            
            // Add new highlight
            if (targetIndex < paragraphs.length) {
                paragraphs[targetIndex].classList.add('highlighted');
                this.currentParagraphIndex = targetIndex;
                
                // Smooth scroll to paragraph
                paragraphs[targetIndex].scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
                });
            }
        }
    }

    onStoryComplete() {
        this.isPlaying = false;
        this.updatePlayButton();
        
        // Show completion animation
        this.showCompletionAnimation();
        
        // Reset to beginning
        this.currentTime = 0;
        this.updateProgressBar();
        
        // Clear Web Speech timer if exists
        if (this.webSpeechTimer) {
            clearInterval(this.webSpeechTimer);
            this.webSpeechTimer = null;
        }
    }

    showCompletionAnimation() {
        // Create sweet dreams message
        const message = document.createElement('div');
        message.className = 'completion-message';
        message.innerHTML = `
            <div class="completion-content">
                <div class="moon-stars">
                    <span>🌙</span>
                    <span>⭐</span>
                    <span>✨</span>
                </div>
                <h3>Sweet Dreams!</h3>
                <p>The story has ended. Time for wonderful dreams...</p>
            </div>
        `;
        
        document.body.appendChild(message);
        
        // Animate in
        setTimeout(() => {
            message.classList.add('show');
        }, 100);
        
        // Remove after 5 seconds
        setTimeout(() => {
            message.classList.remove('show');
            setTimeout(() => {
                message.remove();
            }, 500);
        }, 5000);
    }

    showPlaybackError() {
        const errorMsg = document.createElement('div');
        errorMsg.className = 'audio-error-message';
        errorMsg.textContent = 'Unable to play audio. Please check your connection and try again.';
        
        const audioControls = document.getElementById('audioControls');
        if (audioControls) {
            audioControls.appendChild(errorMsg);
            setTimeout(() => errorMsg.remove(), 5000);
        }
    }

    formatTime(seconds) {
        if (isNaN(seconds) || seconds === Infinity) {
            return '0:00';
        }
        
        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    }

    destroy() {
        // Clean up audio resources
        if (this.audio) {
            this.audio.pause();
            this.audio.src = '';
            this.audio = null;
        }
        
        if (this.webSpeechSynth) {
            this.webSpeechSynth.cancel();
        }
        
        if (this.webSpeechTimer) {
            clearInterval(this.webSpeechTimer);
        }
        
        // Remove event listeners
        if (this.playPauseBtn) {
            this.playPauseBtn.removeEventListener('click', this.togglePlayPause);
        }
    }
}

// Voice Selection Manager
class VoiceManager {
    constructor() {
        this.voices = [];
        this.selectedVoice = null;
        this.init();
    }

    init() {
        if ('speechSynthesis' in window) {
            // Load voices
            this.loadVoices();
            
            // Chrome loads voices asynchronously
            if (speechSynthesis.onvoiceschanged !== undefined) {
                speechSynthesis.onvoiceschanged = () => this.loadVoices();
            }
        }
    }

    loadVoices() {
        this.voices = speechSynthesis.getVoices();
        this.categorizeVoices();
    }

    categorizeVoices() {
        // Categorize voices for bedtime stories
        this.childFriendlyVoices = this.voices.filter(voice => {
            const name = voice.name.toLowerCase();
            const lang = voice.lang.toLowerCase();
            
            // Prefer female voices for bedtime stories
            const isFemale = name.includes('female') || 
                           name.includes('samantha') || 
                           name.includes('victoria') ||
                           name.includes('karen') ||
                           name.includes('moira') ||
                           name.includes('tessa');
            
            // English voices only
            const isEnglish = lang.startsWith('en');
            
            return isEnglish && (isFemale || name.includes('child'));
        });

        // Set default voice
        if (this.childFriendlyVoices.length > 0) {
            this.selectedVoice = this.childFriendlyVoices[0];
        } else if (this.voices.length > 0) {
            // Fallback to any English voice
            this.selectedVoice = this.voices.find(v => v.lang.startsWith('en')) || this.voices[0];
        }
    }

    getSelectedVoice() {
        return this.selectedVoice;
    }

    setVoice(voiceIndex) {
        if (voiceIndex >= 0 && voiceIndex < this.voices.length) {
            this.selectedVoice = this.voices[voiceIndex];
        }
    }
}

// Background Music Manager
class BackgroundMusicManager {
    constructor() {
        this.musicTracks = {
            lullaby: this.createLullabyDataUrl(),
            nature: this.createNatureSoundsDataUrl(),
            magical: this.createMagicalDataUrl()
        };
        this.currentTrack = null;
        this.audio = null;
        this.volume = 0.2; // Keep background music quiet
    }

    createLullabyDataUrl() {
        // This would normally load an actual audio file
        // For now, returning null as placeholder
        return null;
    }

    createNatureSoundsDataUrl() {
        return null;
    }

    createMagicalDataUrl() {
        return null;
    }

    play(trackName = 'lullaby') {
        if (!this.musicTracks[trackName]) return;
        
        if (this.audio) {
            this.stop();
        }
        
        this.audio = new Audio(this.musicTracks[trackName]);
        this.audio.volume = this.volume;
        this.audio.loop = true;
        this.currentTrack = trackName;
        
        this.audio.play().catch(error => {
            console.log('Background music autoplay prevented:', error);
        });
    }

    stop() {
        if (this.audio) {
            this.audio.pause();
            this.audio = null;
            this.currentTrack = null;
        }
    }

    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        if (this.audio) {
            this.audio.volume = this.volume;
        }
    }

    fadeOut(duration = 3000) {
        if (!this.audio) return;
        
        const startVolume = this.audio.volume;
        const fadeInterval = 50;
        const volumeStep = startVolume / (duration / fadeInterval);
        
        const fade = setInterval(() => {
            if (this.audio.volume > volumeStep) {
                this.audio.volume -= volumeStep;
            } else {
                this.audio.volume = 0;
                clearInterval(fade);
                this.stop();
            }
        }, fadeInterval);
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        BedtimeAudioPlayer,
        VoiceManager,
        BackgroundMusicManager
    };
}