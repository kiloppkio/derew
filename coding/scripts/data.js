const musicLibrary = {
    songs: [
        {
            id: 1,
            title: "Blinding Lights",
            artist: "The Weeknd",
            album: "After Hours",
            duration: 203,
            cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop",
            audio: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav",
            genre: "Pop",
            year: 2020,
            liked: false
        },
        {
            id: 2,
            title: "Shape of You", 
            artist: "Ed Sheeran",
            album: "÷ (Divide)",
            duration: 233,
            cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=300&fit=crop",
            audio: "https://www.soundjay.com/buttons/sounds/button-09.mp3",
            genre: "Pop",
            year: 2017,
            liked: true
        },
        {
            id: 3,
            title: "Bohemian Rhapsody",
            artist: "Queen",
            album: "A Night at the Opera", 
            duration: 354,
            cover: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=300&h=300&fit=crop",
            audio: "https://www.soundjay.com/mechanical/sounds/camera-shutter-click-01.mp3",
            genre: "Rock",
            year: 1975,
            liked: false
        },
        {
            id: 4,
            title: "Save Your Tears",
            artist: "The Weeknd",
            album: "After Hours",
            duration: 215,
            cover: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=300&h=300&fit=crop",
           audio: "https://www.soundjay.com/communication/sounds/phone-ringing-1.mp3",
            genre: "Pop",
            year: 2020,
            liked: false
        },
        {
            id: 5,
            title: "Bad Guy",
            artist: "Billie Eilish", 
            album: "When We All Fall Asleep, Where Do We Go?",
            duration: 194,
            cover: "https://images.unsplash.com/photo-1571974599782-87624638275f?w=300&h=300&fit=crop",
            audio: "https://www.soundjay.com/misc/sounds/bell-ringing-04.wav",
            genre: "Electropop", 
            year: 2019,
            liked: true
        }
    ],

    // Data untuk section beranda
    featured: [
        {
            id: 1,
            title: "New Releases",
            type: "album",
            items: [1, 4, 6] // ID lagu/album
        },
        {
            id: 2,
            title: "Popular Artists",
            type: "artist",
            items: ["The Weeknd", "Ed Sheeran", "Billie Eilish"]
        },
        {
            id: 3,
            title: "Trending Now",
            type: "playlist",
            items: [2, 1] // ID playlist
        }
    ]
};

// Utility Functions
const MusicUtils = {
    // Format durasi dari detik ke menit:detik
    formatDuration: function(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    },

    // Cari lagu berdasarkan kriteria
    searchSongs: function(query) {
        const lowerQuery = query.toLowerCase();
        return this.songs.filter(song => 
            song.title.toLowerCase().includes(lowerQuery) ||
            song.artist.toLowerCase().includes(lowerQuery) ||
            song.album.toLowerCase().includes(lowerQuery) ||
            song.genre.toLowerCase().includes(lowerQuery)
        );
    },

    // Dapatkan lagu by ID
    getSongById: function(id) {
        return this.songs.find(song => song.id === id);
    },

    // Dapatkan playlist by ID
    getPlaylistById: function(id) {
        return this.playlists.find(playlist => playlist.id === id);
    },

    // Toggle status like/unlike
    toggleLike: function(songId) {
        const song = this.getSongById(songId);
        if (song) {
            song.liked = !song.liked;
            this.saveToLocalStorage();
            return song.liked;
        }
        return false;
    },

    // Dapatkan lagu favorit
    getLikedSongs: function() {
        return this.songs.filter(song => song.liked);
    },

    // Dapatkan lagu oleh artist tertentu
    getSongsByArtist: function(artistName) {
        return this.songs.filter(song => 
            song.artist.toLowerCase().includes(artistName.toLowerCase())
        );
    },

    // Dapatkan lagu by genre
    getSongsByGenre: function(genre) {
        return this.songs.filter(song => 
            song.genre.toLowerCase() === genre.toLowerCase()
        );
    },

    // Shuffle array (untuk random play)
    shuffleArray: function(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    },

    // Simpan data ke localStorage
    saveToLocalStorage: function() {
        try {
            const userData = {
                likedSongs: this.songs.filter(song => song.liked).map(song => song.id),
                recentPlays: this.getRecentPlays(),
                volume: this.getVolume()
            };
            localStorage.setItem('waveMusicData', JSON.stringify(userData));
        } catch (error) {
            console.warn('Gagal menyimpan ke localStorage:', error);
        }
    },

    // Load data dari localStorage
    loadFromLocalStorage: function() {
        try {
            const saved = localStorage.getItem('waveMusicData');
            if (saved) {
                const userData = JSON.parse(saved);
                
                // Update status liked songs
                this.songs.forEach(song => {
                    song.liked = userData.likedSongs.includes(song.id);
                });
                
                return userData;
            }
        } catch (error) {
            console.warn('Gagal memuat dari localStorage:', error);
        }
        return null;
    },

    // Recent plays tracking
    addToRecentPlays: function(songId) {
        let recent = this.getRecentPlays();
        recent = recent.filter(id => id !== songId); // Hapus duplikat
        recent.unshift(songId); // Tambah di awal
        recent = recent.slice(0, 10); // Simpan hanya 10 terakhir
        
        localStorage.setItem('recentPlays', JSON.stringify(recent));
    },

    getRecentPlays: function() {
        try {
            return JSON.parse(localStorage.getItem('recentPlays')) || [];
        } catch {
            return [];
        }
    },

    // Volume management
    saveVolume: function(volume) {
        localStorage.setItem('volume', volume.toString());
    },

    getVolume: function() {
        const saved = localStorage.getItem('volume');
        return saved ? parseInt(saved) : 50;
    }
};

// Export untuk penggunaan global
window.musicLibrary = musicLibrary;
window.MusicUtils = MusicUtils;

// Demo function untuk testing
function demoMusicFunctions() {
    console.log('🎵 Music Library Loaded!');
    console.log('Total Songs:', musicLibrary.songs.length);
    console.log('Total Playlists:', musicLibrary.playlists.length);
    
    // Test search
    const results = MusicUtils.searchSongs('weeknd');
    console.log('Search "weeknd":', results);
    
    // Test duration format
    console.log('Duration 203s:', MusicUtils.formatDuration(203));
}

// Auto-load data dari localStorage saat script dimuat
document.addEventListener('DOMContentLoaded', function() {
    MusicUtils.loadFromLocalStorage();
    console.log('🎶 WaveMusic Data Loaded!');
});