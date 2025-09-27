// App.js - Updated for player integration
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎶 WaveMusic App Loaded');
    
    // Wait for player to initialize
    setTimeout(() => {
        loadMusicGrid();
        setupEventListeners();
        testPlayerIntegration();
    }, 500);
});

// Load music grid - UPDATED
function loadMusicGrid() {
    const musicGrid = document.getElementById('musicGrid');
    
    if (!musicGrid) {
        console.error('Music grid element not found!');
        return;
    }
    
    musicGrid.innerHTML = '';
    
    musicLibrary.songs.forEach(song => {
        const musicCard = document.createElement('div');
        musicCard.className = 'music-card';
        musicCard.innerHTML = `
            <div style="position:relative;">
                <img src="${song.cover}" alt="${song.title}" class="album-art">
                <div class="play-overlay">
                    <i class="fas fa-play"></i>
                </div>
            </div>
            <div class="music-info">
                <h3>${song.title}</h3>
                <p>${song.artist} • ${song.album}</p>
                <p style="color:#666; font-size:0.8rem;">${MusicUtils.formatDuration(song.duration)}</p>
                ${song.liked ? '<i class="fas fa-heart" style="color:#ff6b6b; float:right;"></i>' : ''}
            </div>
        `;
        
        // Click event untuk play - UPDATED
        musicCard.addEventListener('click', function() {
            if (window.musicPlayer) {
                window.musicPlayer.playSong(song);
            } else {
                console.error('Music player not initialized!');
            }
        });
        
        musicGrid.appendChild(musicCard);
    });
    
    console.log('✅ Music grid loaded with', musicLibrary.songs.length, 'songs');
}

// Setup event listeners
function setupEventListeners() {
    // Play/Pause button - UPDATED untuk musicPlayer
    const playPauseBtn = document.getElementById('playPauseBtn');
    if (playPauseBtn) {
        playPauseBtn.addEventListener('click', function() {
            if (window.musicPlayer) {
                window.musicPlayer.togglePlayPause();
            }
        });
    }
    
    // Next button - UPDATED
    const nextBtn = document.getElementById('nextBtn');
    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            if (window.musicPlayer) {
                window.musicPlayer.nextSong();
            }
        });
    }
    
    // Previous button - UPDATED
    const prevBtn = document.getElementById('prevBtn');
    if (prevBtn) {
        prevBtn.addEventListener('click', function() {
            if (window.musicPlayer) {
                window.musicPlayer.previousSong();
            }
        });
    }
    
    // Volume slider - UPDATED (sebenarnya sudah di handle di player.js, tapi backup)
    const volumeSlider = document.getElementById('volumeSlider');
    if (volumeSlider) {
        volumeSlider.addEventListener('input', function(e) {
            if (window.musicPlayer) {
                window.musicPlayer.setVolume(parseInt(e.target.value));
            }
        });
    }
    
    // Search functionality
    const searchInput = document.querySelector('.search-bar input');
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            const query = e.target.value;
            if (query.length > 2) {
                searchSongs(query);
            } else if (query.length === 0) {
                loadMusicGrid(); // Reset ke semua lagu
            }
        });
    }
    
    // Theme toggle
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            toggleTheme();
        });
    }
    
    console.log('✅ Event listeners setup completed');
}

// Search songs function
function searchSongs(query) {
    const results = MusicUtils.searchSongs(query);
    const musicGrid = document.getElementById('musicGrid');
    
    if (!musicGrid) return;
    
    musicGrid.innerHTML = '';
    
    if (results.length === 0) {
        musicGrid.innerHTML = `
            <div style="grid-column:1/-1; text-align:center; padding:40px; color:#666;">
                <i class="fas fa-search" style="font-size:3rem; margin-bottom:20px;"></i>
                <h3>Tidak ada hasil untuk "${query}"</h3>
                <p>Coba dengan kata kunci lain</p>
            </div>
        `;
        return;
    }
    
    results.forEach(song => {
        const musicCard = document.createElement('div');
        musicCard.className = 'music-card';
        musicCard.innerHTML = `
            <div style="position:relative;">
                <img src="${song.cover}" alt="${song.title}" class="album-art">
                <div class="play-overlay">
                    <i class="fas fa-play"></i>
                </div>
            </div>
            <div class="music-info">
                <h3>${song.title}</h3>
                <p>${song.artist} • ${song.album}</p>
                <p style="color:#666; font-size:0.8rem;">${MusicUtils.formatDuration(song.duration)}</p>
                ${song.liked ? '<i class="fas fa-heart" style="color:#ff6b6b; float:right;"></i>' : ''}
            </div>
        `;
        
        musicCard.addEventListener('click', function() {
            if (window.musicPlayer) {
                window.musicPlayer.playSong(song);
            }
        });
        
        musicGrid.appendChild(musicCard);
    });
    
    console.log('🔍 Search results:', results.length, 'songs found');
}

// Theme toggle function
function toggleTheme() {
    const body = document.body;
    const themeToggle = document.querySelector('.theme-toggle i');
    
    if (body.classList.contains('light-theme')) {
        // Switch to dark theme
        body.classList.remove('light-theme');
        themeToggle.className = 'fas fa-moon';
        localStorage.setItem('theme', 'dark');
    } else {
        // Switch to light theme
        body.classList.add('light-theme');
        themeToggle.className = 'fas fa-sun';
        localStorage.setItem('theme', 'light');
    }
}

// Load saved theme
function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    const body = document.body;
    const themeToggle = document.querySelector('.theme-toggle i');
    
    if (savedTheme === 'light') {
        body.classList.add('light-theme');
        themeToggle.className = 'fas fa-sun';
    } else {
        body.classList.remove('light-theme');
        themeToggle.className = 'fas fa-moon';
    }
}

// Test player integration
function testPlayerIntegration() {
    console.log('🧪 Testing Player Integration...');
    console.log('Music Player available:', !!window.musicPlayer);
    console.log('Songs in library:', musicLibrary.songs.length);
    
    // Load saved theme
    loadTheme();
    
    // Test notification system
    setTimeout(() => {
        if (window.musicPlayer) {
            window.musicPlayer.showNotification('WaveMusic siap digunakan!', 'success');
        }
    }, 1000);
}

// Navigation functionality
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-links a');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all links
            navLinks.forEach(l => l.parentElement.classList.remove('active'));
            
            // Add active class to clicked link
            this.parentElement.classList.add('active');
            
            // Handle different sections
            const linkText = this.textContent.trim();
            handleNavigation(linkText);
        });
    });
}

// Handle navigation to different sections
function handleNavigation(section) {
    const content = document.querySelector('.content');
    
    switch(section) {
        case 'Beranda':
            content.innerHTML = `
                <div class="welcome-section">
                    <h1>Selamat Datang di WaveMusic</h1>
                    <p>Dengarkan musik terbaik dari berbagai genre</p>
                </div>
                <div class="music-grid" id="musicGrid"></div>
            `;
            loadMusicGrid();
            break;
            
        case 'Jelajahi':
            content.innerHTML = `
                <div class="welcome-section">
                    <h1>Jelajahi Musik</h1>
                    <p>Temukan lagu-lagu baru dari berbagai genre</p>
                </div>
                <div class="music-grid" id="musicGrid"></div>
            `;
            loadMusicGrid();
            break;
            
        case 'Favorit':
            const likedSongs = MusicUtils.getLikedSongs();
            content.innerHTML = `
                <div class="welcome-section">
                    <h1>Lagu Favorit</h1>
                    <p>${likedSongs.length} lagu yang Anda sukai</p>
                </div>
                <div class="music-grid" id="musicGrid"></div>
            `;
            loadLikedSongs();
            break;
            
        case 'Terbaru':
            content.innerHTML = `
                <div class="welcome-section">
                    <h1>Baru Saja Diputar</h1>
                    <p>Lanjutkan mendengarkan dari sebelumnya</p>
                </div>
                <div class="music-grid" id="musicGrid"></div>
            `;
            loadRecentSongs();
            break;
    }
}

// Load liked songs
function loadLikedSongs() {
    const likedSongs = MusicUtils.getLikedSongs();
    const musicGrid = document.getElementById('musicGrid');
    
    if (!musicGrid) return;
    
    musicGrid.innerHTML = '';
    
    if (likedSongs.length === 0) {
        musicGrid.innerHTML = `
            <div style="grid-column:1/-1; text-align:center; padding:40px; color:#666;">
                <i class="far fa-heart" style="font-size:3rem; margin-bottom:20px;"></i>
                <h3>Belum ada lagu favorit</h3>
                <p>Klik ikon hati pada lagu untuk menambahkannya ke favorit</p>
            </div>
        `;
        return;
    }
    
    likedSongs.forEach(song => {
        const musicCard = createMusicCard(song);
        musicGrid.appendChild(musicCard);
    });
}

// Load recent songs
function loadRecentSongs() {
    const recentIds = MusicUtils.getRecentPlays();
    const recentSongs = recentIds.map(id => MusicUtils.getSongById(id)).filter(song => song);
    const musicGrid = document.getElementById('musicGrid');
    
    if (!musicGrid) return;
    
    musicGrid.innerHTML = '';
    
    if (recentSongs.length === 0) {
        musicGrid.innerHTML = `
            <div style="grid-column:1/-1; text-align:center; padding:40px; color:#666;">
                <i class="far fa-clock" style="font-size:3rem; margin-bottom:20px;"></i>
                <h3>Belum ada riwayat pemutaran</h3>
                <p>Mulai dengarkan musik untuk melihat riwayat di sini</p>
            </div>
        `;
        return;
    }
    
    recentSongs.forEach(song => {
        const musicCard = createMusicCard(song);
        musicGrid.appendChild(musicCard);
    });
}

// Helper function to create music card
function createMusicCard(song) {
    const musicCard = document.createElement('div');
    musicCard.className = 'music-card';
    musicCard.innerHTML = `
        <div style="position:relative;">
            <img src="${song.cover}" alt="${song.title}" class="album-art">
            <div class="play-overlay">
                <i class="fas fa-play"></i>
            </div>
        </div>
        <div class="music-info">
            <h3>${song.title}</h3>
            <p>${song.artist} • ${song.album}</p>
            <p style="color:#666; font-size:0.8rem;">${MusicUtils.formatDuration(song.duration)}</p>
            ${song.liked ? '<i class="fas fa-heart" style="color:#ff6b6b; float:right;"></i>' : ''}
        </div>
    `;
    
    musicCard.addEventListener('click', function() {
        if (window.musicPlayer) {
            window.musicPlayer.playSong(song);
        }
    });
    
    return musicCard;
}

// Initialize navigation
setupNavigation();