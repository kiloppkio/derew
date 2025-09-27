// Mock Player untuk testing UI tanpa audio nyata
class MockMusicPlayer {
    constructor() {
        this.isPlaying = false;
        this.currentTime = 0;
        this.duration = 180;
        this.currentSong = null;
        this.progressInterval = null;
    }

    // Simulasi play
    play(song) {
        this.currentSong = song;
        this.isPlaying = true;
        this.currentTime = 0;
        
        console.log('🎵 Mock Player: Playing', song.title);
        
        // Update UI
        this.updatePlayerUI(song);
        
        // Simulasi progress bar bergerak
        this.progressInterval = setInterval(() => {
            if (this.isPlaying && this.currentTime < this.duration) {
                this.currentTime += 1;
                this.updateProgressBar();
                
                // Auto finish setelah duration
                if (this.currentTime >= this.duration) {
                    this.stop();
                }
            }
        }, 1000);
    }

    // Simulasi pause
    pause() {
        this.isPlaying = false;
        if (this.progressInterval) {
            clearInterval(this.progressInterval);
        }
        console.log('⏸️ Mock Player: Paused');
    }

    // Simulasi stop
    stop() {
        this.isPlaying = false;
        this.currentTime = 0;
        if (this.progressInterval) {
            clearInterval(this.progressInterval);
        }
        console.log('⏹️ Mock Player: Stopped');
    }

    // Update UI player
    updatePlayerUI(song) {
        // Update song info
        if (document.getElementById('currentTitle')) {
            document.getElementById('currentTitle').textContent = song.title;
            document.getElementById('currentArtist').textContent = song.artist;
            document.getElementById('currentCover').src = song.cover;
            document.getElementById('currentTime').textContent = '0:00';
            document.getElementById('totalTime').textContent = this.formatTime(this.duration);
        }
        
        // Update play/pause button
        this.updatePlayButton();
    }

    // Update progress bar
    updateProgressBar() {
        const progress = document.getElementById('progress');
        const currentTimeElem = document.getElementById('currentTime');
        
        if (progress && currentTimeElem) {
            const progressPercent = (this.currentTime / this.duration) * 100;
            progress.style.width = progressPercent + '%';
            currentTimeElem.textContent = this.formatTime(this.currentTime);
        }
    }

    // Format time
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    // Update play/pause button
    updatePlayButton() {
        const playIcon = document.getElementById('playIcon');
        if (playIcon) {
            playIcon.className = this.isPlaying ? 'fas fa-pause' : 'fas fa-play';
        }
    }
}

// Initialize mock player
window.mockPlayer = new MockMusicPlayer();