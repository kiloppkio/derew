// Music Player Class - Core functionality
class MusicPlayer {
    constructor() {
        this.audioElement = document.getElementById('audioPlayer');
        this.currentSong = null;
        this.isPlaying = false;
        this.currentTime = 0;
        this.volume = 50;
        this.shuffle = false;
        this.repeat = false; // false: no repeat, true: repeat all, 'one': repeat one
        this.queue = [];
        this.currentIndex = -1;
        this.progressInterval = null;

        this.initializePlayer();
        this.loadSavedSettings();
    }

    // Initialize player event listeners
    initializePlayer() {
        // Audio element events
        this.audioElement.addEventListener('loadedmetadata', () => {
            this.updateTotalTime();
        });

        this.audioElement.addEventListener('timeupdate', () => {
            this.updateProgress();
        });

        this.audioElement.addEventListener('ended', () => {
            this.onSongEnded();
        });

        this.audioElement.addEventListener('error', (e) => {
            console.error('Audio error:', e);
            this.handleAudioError();
        });

        // Player control events
        this.setupControlEvents();
        
        console.log('🎵 Music Player Initialized');
    }

    // Setup control button events
    setupControlEvents() {
        // Play/Pause
        document.getElementById('playPauseBtn').addEventListener('click', () => {
            this.togglePlayPause();
        });

        // Next
        document.getElementById('nextBtn').addEventListener('click', () => {
            this.nextSong();
        });

        // Previous
        document.getElementById('prevBtn').addEventListener('click', () => {
            this.previousSong();
        });

        // Shuffle
        document.getElementById('shuffleBtn').addEventListener('click', () => {
            this.toggleShuffle();
        });

        // Repeat
        document.getElementById('repeatBtn').addEventListener('click', () => {
            this.toggleRepeat();
        });

        // Like
        document.getElementById('likeBtn').addEventListener('click', () => {
            this.toggleLike();
        });

        // Volume slider
        document.getElementById('volumeSlider').addEventListener('input', (e) => {
            this.setVolume(parseInt(e.target.value));
        });

        // Progress bar click
        document.querySelector('.progress-bar').addEventListener('click', (e) => {
            this.seek(e);
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
    }

    // Load saved settings from localStorage
    loadSavedSettings() {
        // Volume
        const savedVolume = MusicUtils.getVolume();
        this.setVolume(savedVolume);
        document.getElementById('volumeSlider').value = savedVolume;

        // Recent plays untuk queue
        const recentPlays = MusicUtils.getRecentPlays();
        if (recentPlays.length > 0) {
            this.queue = recentPlays.map(id => MusicUtils.getSongById(id)).filter(song => song);
        }
    }

    // Play a song
    playSong(song, addToQueue = true) {
        if (!song || !song.audio) {
            console.warn('Song or audio source missing:', song);
            this.showNotification('Audio tidak tersedia', 'error');
            return;
        }

        try {
            // Stop current playback
            this.pause();

            // Set new song
            this.currentSong = song;
            this.audioElement.src = song.audio;
            
            // Add to queue if not already there
            if (addToQueue && !this.queue.includes(song)) {
                this.queue.unshift(song);
                this.currentIndex = 0;
            }

            // Load and play
            this.audioElement.load();
            
            // Use promise for better error handling
            const playPromise = this.audioElement.play();
            
            if (playPromise !== undefined) {
                playPromise.then(() => {
                    this.isPlaying = true;
                    this.updatePlayerUI();
                    this.updatePlayButton();
                    MusicUtils.addToRecentPlays(song.id);
                    
                    console.log('🎵 Now playing:', song.title);
                    this.showNotification(`Memutar: ${song.title} - ${song.artist}`, 'success');
                }).catch(error => {
                    console.error('Play failed:', error);
                    this.handleAudioError();
                });
            }

        } catch (error) {
            console.error('Error playing song:', error);
            this.handleAudioError();
        }
    }

    // Toggle play/pause
    togglePlayPause() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }

    // Play current song
    play() {
        if (!this.currentSong) {
            // If no song selected, play first song from library
            if (musicLibrary.songs.length > 0) {
                this.playSong(musicLibrary.songs[0]);
            }
            return;
        }

        this.audioElement.play().then(() => {
            this.isPlaying = true;
            this.updatePlayButton();
        }).catch(error => {
            console.error('Play error:', error);
        });
    }

    // Pause current song
    pause() {
        this.audioElement.pause();
        this.isPlaying = false;
        this.updatePlayButton();
        
        if (this.progressInterval) {
            clearInterval(this.progressInterval);
        }
    }

    // Next song
    nextSong() {
        if (this.queue.length === 0) return;

        if (this.shuffle) {
            this.playRandomSong();
        } else {
            this.currentIndex = (this.currentIndex + 1) % this.queue.length;
            this.playSong(this.queue[this.currentIndex], false);
        }
    }

    // Previous song
    previousSong() {
        if (this.queue.length === 0) return;

        if (this.currentTime > 3) {
            // Restart current song if more than 3 seconds played
            this.seekTo(0);
        } else {
            // Go to previous song
            this.currentIndex = this.currentIndex > 0 ? this.currentIndex - 1 : this.queue.length - 1;
            this.playSong(this.queue[this.currentIndex], false);
        }
    }

    // Play random song
    playRandomSong() {
        if (this.queue.length === 0) return;
        
        const randomIndex = Math.floor(Math.random() * this.queue.length);
        this.currentIndex = randomIndex;
        this.playSong(this.queue[randomIndex], false);
    }

    // Toggle shuffle
    toggleShuffle() {
        this.shuffle = !this.shuffle;
        const shuffleBtn = document.getElementById('shuffleBtn');
        
        if (this.shuffle) {
            shuffleBtn.classList.add('active');
            shuffleBtn.innerHTML = '<i class="fas fa-random" style="color:#6c63ff"></i>';
            this.showNotification('Shuffle: ON', 'info');
        } else {
            shuffleBtn.classList.remove('active');
            shuffleBtn.innerHTML = '<i class="fas fa-random"></i>';
            this.showNotification('Shuffle: OFF', 'info');
        }
    }

    // Toggle repeat
    toggleRepeat() {
        const repeatBtn = document.getElementById('repeatBtn');
        
        if (!this.repeat) {
            this.repeat = true;
            repeatBtn.classList.add('active');
            repeatBtn.innerHTML = '<i class="fas fa-redo" style="color:#6c63ff"></i>';
            this.showNotification('Repeat: All', 'info');
        } else if (this.repeat === true) {
            this.repeat = 'one';
            repeatBtn.innerHTML = '<i class="fas fa-redo" style="color:#6c63ff"></i><sup>1</sup>';
            this.showNotification('Repeat: One', 'info');
        } else {
            this.repeat = false;
            repeatBtn.classList.remove('active');
            repeatBtn.innerHTML = '<i class="fas fa-redo"></i>';
            this.showNotification('Repeat: OFF', 'info');
        }
    }

    // Toggle like
    toggleLike() {
        if (!this.currentSong) return;
        
        const liked = MusicUtils.toggleLike(this.currentSong.id);
        const likeBtn = document.getElementById('likeBtn');
        
        if (liked) {
            likeBtn.classList.add('liked');
            likeBtn.innerHTML = '<i class="fas fa-heart"></i>';
            this.showNotification('Ditambahkan ke Favorit', 'success');
        } else {
            likeBtn.classList.remove('liked');
            likeBtn.innerHTML = '<i class="far fa-heart"></i>';
            this.showNotification('Dihapus dari Favorit', 'info');
        }
    }

    // Set volume
    setVolume(volume) {
        this.volume = volume;
        this.audioElement.volume = volume / 100;
        MusicUtils.saveVolume(volume);
        
        // Update volume icon based on level
        const volumeIcon = document.querySelector('.volume-control i');
        if (volume === 0) {
            volumeIcon.className = 'fas fa-volume-mute';
        } else if (volume < 50) {
            volumeIcon.className = 'fas fa-volume-down';
        } else {
            volumeIcon.className = 'fas fa-volume-up';
        }
    }

    // Seek to position in song
    seek(event) {
        const progressBar = event.currentTarget;
        const clickPosition = event.offsetX;
        const totalWidth = progressBar.offsetWidth;
        const seekPercentage = clickPosition / totalWidth;
        const seekTime = seekPercentage * this.audioElement.duration;
        
        this.seekTo(seekTime);
    }

    // Seek to specific time
    seekTo(time) {
        if (this.audioElement.duration) {
            this.audioElement.currentTime = time;
            this.updateProgress();
        }
    }

    // Update progress bar and time
    updateProgress() {
        if (this.audioElement.duration) {
            this.currentTime = this.audioElement.currentTime;
            const progressPercent = (this.currentTime / this.audioElement.duration) * 100;
            
            const progressBar = document.getElementById('progress');
            const currentTimeElem = document.getElementById('currentTime');
            
            if (progressBar) {
                progressBar.style.width = progressPercent + '%';
            }
            
            if (currentTimeElem) {
                currentTimeElem.textContent = this.formatTime(this.currentTime);
            }
        }
    }

    // Update total time display
    updateTotalTime() {
        const totalTimeElem = document.getElementById('totalTime');
        if (totalTimeElem && this.audioElement.duration) {
            totalTimeElem.textContent = this.formatTime(this.audioElement.duration);
        }
    }

    // Format time (seconds to MM:SS)
    formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    // Update player UI with current song info
    updatePlayerUI() {
        if (!this.currentSong) return;

        // Update song info
        document.getElementById('currentTitle').textContent = this.currentSong.title;
        document.getElementById('currentArtist').textContent = this.currentSong.artist;
        document.getElementById('currentCover').src = this.currentSong.cover;
        
        // Update like button
        const likeBtn = document.getElementById('likeBtn');
        if (this.currentSong.liked) {
            likeBtn.classList.add('liked');
            likeBtn.innerHTML = '<i class="fas fa-heart"></i>';
        } else {
            likeBtn.classList.remove('liked');
            likeBtn.innerHTML = '<i class="far fa-heart"></i>';
        }
        
        // Update total time
        this.updateTotalTime();
    }

    // Update play/pause button
    updatePlayButton() {
        const playIcon = document.getElementById('playIcon');
        if (playIcon) {
            playIcon.className = this.isPlaying ? 'fas fa-pause' : 'fas fa-play';
        }
    }

    // Handle song ended
    onSongEnded() {
        if (this.repeat === 'one') {
            // Repeat current song
            this.seekTo(0);
            this.play();
        } else if (this.repeat === true) {
            // Repeat queue
            this.nextSong();
        } else {
            // No repeat - stop or play next based on queue
            if (this.queue.length > 1) {
                this.nextSong();
            } else {
                this.pause();
                this.isPlaying = false;
                this.updatePlayButton();
            }
        }
    }

    // Handle audio errors
    handleAudioError() {
        console.warn('Audio error occurred');
        this.showNotification('Error memutar audio', 'error');
        
        // Try to play next song if available
        if (this.queue.length > 1) {
            setTimeout(() => {
                this.nextSong();
            }, 2000);
        }
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'error' ? 'exclamation-triangle' : type === 'success' ? 'check-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;
        
        // Add styles if not already added
        if (!document.querySelector('#notification-styles')) {
            const styles = document.createElement('style');
            styles.id = 'notification-styles';
            styles.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: rgba(0,0,0,0.8);
                    color: white;
                    padding: 15px 20px;
                    border-radius: 10px;
                    z-index: 10000;
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(255,255,255,0.1);
                    transform: translateX(400px);
                    transition: transform 0.3s ease;
                }
                .notification.success { border-left: 4px solid #4CAF50; }
                .notification.error { border-left: 4px solid #f44336; }
                .notification.info { border-left: 4px solid #2196F3; }
                .notification-content { display: flex; align-items: center; gap: 10px; }
                .notification.show { transform: translateX(0); }
            `;
            document.head.appendChild(styles);
        }
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => notification.classList.add('show'), 100);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Keyboard shortcuts
    handleKeyboardShortcuts(event) {
        // Skip if user is typing in input field
        if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
            return;
        }

        switch(event.code) {
            case 'Space':
                event.preventDefault();
                this.togglePlayPause();
                break;
            case 'ArrowRight':
                event.preventDefault();
                this.seekTo(this.currentTime + 10); // Forward 10 seconds
                break;
            case 'ArrowLeft':
                event.preventDefault();
                this.seekTo(this.currentTime - 10); // Backward 10 seconds
                break;
            case 'ArrowUp':
                event.preventDefault();
                this.setVolume(Math.min(this.volume + 10, 100));
                document.getElementById('volumeSlider').value = this.volume;
                break;
            case 'ArrowDown':
                event.preventDefault();
                this.setVolume(Math.max(this.volume - 10, 0));
                document.getElementById('volumeSlider').value = this.volume;
                break;
            case 'KeyM':
                event.preventDefault();
                this.setVolume(this.volume === 0 ? 50 : 0);
                document.getElementById('volumeSlider').value = this.volume;
                break;
        }
    }

    // Add songs to queue
    addToQueue(songs) {
        if (Array.isArray(songs)) {
            this.queue.push(...songs);
        } else {
            this.queue.push(songs);
        }
        this.showNotification(`Ditambahkan ke queue: ${songs.length || 1} lagu`, 'info');
    }

    // Clear queue
    clearQueue() {
        this.queue = this.currentSong ? [this.currentSong] : [];
        this.currentIndex = 0;
    }

    // Get current player state
    getState() {
        return {
            currentSong: this.currentSong,
            isPlaying: this.isPlaying,
            currentTime: this.currentTime,
            duration: this.audioElement.duration,
            volume: this.volume,
            shuffle: this.shuffle,
            repeat: this.repeat,
            queue: this.queue,
            currentIndex: this.currentIndex
        };
    }
}

// Initialize music player when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.musicPlayer = new MusicPlayer();
    console.log('🎶 Music Player Ready!');
    
    // Test player functionality
    setTimeout(() => {
        console.log('Player State:', window.musicPlayer.getState());
    }, 1000);
});

// Export for global use
window.MusicPlayer = MusicPlayer;