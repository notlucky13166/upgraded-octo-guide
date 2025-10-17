// Video Player JavaScript
const TMDB_API_KEY = 'af9948790c4e5a90eadd97d97530a9c1';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

let currentVideoId = null;
let currentVideoType = null; // 'movie' or 'sport'
let videoPlayer = null;

// Initialize the player
document.addEventListener('DOMContentLoaded', function() {
    initializePlayer();
});

async function initializePlayer() {
    try {
        // Get video ID and type from URL
        const urlParams = new URLSearchParams(window.location.search);
        const movieId = urlParams.get('movie');
        const sportId = urlParams.get('sport');
        
        if (movieId) {
            currentVideoId = movieId;
            currentVideoType = 'movie';
            await loadMovieContent(movieId);
        } else if (sportId) {
            currentVideoId = sportId;
            currentVideoType = 'sport';
            await loadSportsContent(sportId);
        } else {
            // Default to a sample video
            loadSampleVideo();
        }
        
        // Initialize video player
        setupVideoPlayer();
        
        // Setup event listeners
        setupPlayerEventListeners();
        
    } catch (error) {
        console.error('Error initializing player:', error);
        loadSampleVideo();
    }
}

async function loadMovieContent(movieId) {
    try {
        const response = await fetch(`${TMDB_BASE_URL}/movie/${movieId}?api_key=${TMDB_API_KEY}`);
        const movie = await response.json();
        
        // Update page title
        document.title = `${movie.title} - Abbie Streams`;
        
        // Update content info
        document.getElementById('content-title').textContent = movie.title;
        document.getElementById('content-rating').innerHTML = `<i class="fas fa-star text-yellow-400 mr-1"></i>${movie.vote_average.toFixed(1)}/10`;
        document.getElementById('content-year').textContent = new Date(movie.release_date).getFullYear();
        document.getElementById('content-duration').textContent = movie.runtime ? `${movie.runtime} min` : 'N/A';
        document.getElementById('content-overview').textContent = movie.overview;
        
        // Update genres
        const genresContainer = document.getElementById('content-genres');
        genresContainer.innerHTML = movie.genres.map(genre => 
            `<span class="px-3 py-1 bg-blue-600 rounded-full text-sm">${genre.name}</span>`
        ).join('');
        
        // Load cast information
        await loadMovieCast(movieId);
        
        // Load related movies
        await loadRelatedMovies(movieId);
        
        // Set video source (this would be from a streaming service)
        setVideoSource(getMovieStreamUrl(movieId));
        
    } catch (error) {
        console.error('Error loading movie content:', error);
        loadSampleVideo();
    }
}

async function loadSportsContent(eventId) {
    try {
        // This would fetch sports event details
        // For now, using sample data
        document.title = `Live Sports - Abbie Streams`;
        
        document.getElementById('content-title').textContent = 'Live Sports Event';
        document.getElementById('content-rating').innerHTML = '<i class="fas fa-broadcast-tower text-green-400 mr-1"></i>LIVE';
        document.getElementById('content-year').textContent = 'Live Now';
        document.getElementById('content-duration').textContent = 'Streaming';
        document.getElementById('content-overview').textContent = 'Watch live sports streaming in high quality. Enjoy uninterrupted live sports coverage with multiple camera angles and expert commentary.';
        
        document.getElementById('content-genres').innerHTML = '<span class="px-3 py-1 bg-green-600 rounded-full text-sm">Live Sports</span>';
        document.getElementById('content-cast').textContent = 'Live Commentary Available';
        
        // Load related sports events
        loadRelatedSports();
        
        // Set video source for live stream
        setVideoSource(getSportsStreamUrl(eventId));
        
    } catch (error) {
        console.error('Error loading sports content:', error);
        loadSampleVideo();
    }
}

async function loadMovieCast(movieId) {
    try {
        const response = await fetch(`${TMDB_BASE_URL}/movie/${movieId}/credits?api_key=${TMDB_API_KEY}`);
        const credits = await response.json();
        
        const cast = credits.cast.slice(0, 5); // Top 5 cast members
        const castContainer = document.getElementById('content-cast');
        
        castContainer.innerHTML = cast.map(actor => 
            `<div class="text-sm mb-1">${actor.name} as ${actor.character}</div>`
        ).join('');
        
    } catch (error) {
        console.error('Error loading movie cast:', error);
        document.getElementById('content-cast').textContent = 'Cast information not available';
    }
}

async function loadRelatedMovies(movieId) {
    try {
        const response = await fetch(`${TMDB_BASE_URL}/movie/${movieId}/similar?api_key=${TMDB_API_KEY}&page=1`);
        const data = await response.json();
        
        const relatedContainer = document.getElementById('related-content');
        const movies = data.results.slice(0, 4);
        
        relatedContainer.innerHTML = movies.map(movie => `
            <div class="flex space-x-3 cursor-pointer hover:bg-gray-800 p-2 rounded transition-colors" onclick="openMovieDetails(${movie.id})">
                <img src="${movie.poster_path ? TMDB_IMAGE_BASE_URL + movie.poster_path : 'https://via.placeholder.com/60x90?text=No+Image'}" 
                     alt="${movie.title}" 
                     class="w-12 h-18 object-cover rounded">
                <div class="flex-1">
                    <h4 class="font-semibold text-sm line-clamp-1">${movie.title}</h4>
                    <p class="text-xs text-gray-400">${new Date(movie.release_date).getFullYear()}</p>
                    <div class="flex items-center space-x-1 mt-1">
                        <i class="fas fa-star text-yellow-400 text-xs"></i>
                        <span class="text-xs">${movie.vote_average.toFixed(1)}</span>
                    </div>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error loading related movies:', error);
        document.getElementById('related-content').innerHTML = '<p class="text-gray-400 text-sm">Related content not available</p>';
    }
}

function loadRelatedSports() {
    const relatedContainer = document.getElementById('related-content');
    
    // Sample related sports events
    const relatedEvents = [
        { title: 'Premier League Highlights', sport: 'Football' },
        { title: 'NBA Playoffs', sport: 'Basketball' },
        { title: 'Tennis Grand Slam', sport: 'Tennis' },
        { title: 'Cricket World Cup', sport: 'Cricket' }
    ];
    
    relatedContainer.innerHTML = relatedEvents.map(event => `
        <div class="flex space-x-3 cursor-pointer hover:bg-gray-800 p-2 rounded transition-colors">
            <div class="w-12 h-12 bg-blue-600 rounded flex items-center justify-center">
                <i class="fas fa-trophy text-white"></i>
            </div>
            <div class="flex-1">
                <h4 class="font-semibold text-sm">${event.title}</h4>
                <p class="text-xs text-gray-400">${event.sport}</p>
            </div>
        </div>
    `).join('');
}

function loadSampleVideo() {
    document.title = 'Sample Video - Abbie Streams';
    
    document.getElementById('content-title').textContent = 'Sample Video';
    document.getElementById('content-rating').innerHTML = '<i class="fas fa-play text-blue-400 mr-1"></i>Sample';
    document.getElementById('content-year').textContent = '2024';
    document.getElementById('content-duration').textContent = '1:30';
    document.getElementById('content-overview').textContent = 'This is a sample video for demonstration purposes. Enjoy high-quality streaming with Abbie Streams.';
    
    document.getElementById('content-genres').innerHTML = '<span class="px-3 py-1 bg-purple-600 rounded-full text-sm">Sample</span>';
    document.getElementById('content-cast').textContent = 'Demo Content';
    
    // Load sample related content
    loadRelatedSports();
    
    // Set sample video source
    setVideoSource('https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4');
}

function setupVideoPlayer() {
    videoPlayer = document.getElementById('video-player');
    const loadingOverlay = document.getElementById('loading-overlay');
    
    // Video event listeners
    videoPlayer.addEventListener('loadstart', function() {
        loadingOverlay.style.display = 'flex';
    });
    
    videoPlayer.addEventListener('canplay', function() {
        loadingOverlay.style.display = 'none';
    });
    
    videoPlayer.addEventListener('error', function() {
        loadingOverlay.innerHTML = `
            <div class="text-center text-white">
                <i class="fas fa-exclamation-triangle text-4xl text-red-500 mb-4"></i>
                <p>Unable to load video. Please try again later.</p>
                <button onclick="loadSampleVideo()" class="mt-4 px-4 py-2 bg-blue-600 rounded hover:bg-blue-700">
                    Load Sample Video
                </button>
            </div>
        `;
    });
    
    // Progress tracking
    videoPlayer.addEventListener('timeupdate', function() {
        updateProgress();
    });
    
    // Volume tracking
    videoPlayer.addEventListener('volumechange', function() {
        updateVolumeDisplay();
    });
}

function setupPlayerEventListeners() {
    // Quality selector
    document.getElementById('quality-select').addEventListener('change', function() {
        changeVideoQuality(this.value);
    });
    
    // Fullscreen button
    document.getElementById('fullscreen-btn').addEventListener('click', function() {
        toggleFullscreen();
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (!videoPlayer) return;
        
        switch(e.key) {
            case ' ':
                e.preventDefault();
                togglePlayPause();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                seekBackward();
                break;
            case 'ArrowRight':
                e.preventDefault();
                seekForward();
                break;
            case 'ArrowUp':
                e.preventDefault();
                increaseVolume();
                break;
            case 'ArrowDown':
                e.preventDefault();
                decreaseVolume();
                break;
            case 'f':
                e.preventDefault();
                toggleFullscreen();
                break;
            case 'Escape':
                if (document.fullscreenElement) {
                    document.exitFullscreen();
                }
                break;
        }
    });
}

function setVideoSource(url) {
    if (videoPlayer) {
        const source = document.getElementById('video-source');
        source.src = url;
        videoPlayer.load();
        
        // Update current quality display
        document.getElementById('current-quality').textContent = '720p';
    }
}

function changeVideoQuality(quality) {
    const currentTime = videoPlayer.currentTime;
    const wasPlaying = !videoPlayer.paused;
    
    // In a real implementation, this would switch to a different video source
    // For now, just update the display
    document.getElementById('current-quality').textContent = quality;
    
    // Simulate quality change with a brief loading state
    const loadingOverlay = document.getElementById('loading-overlay');
    loadingOverlay.style.display = 'flex';
    loadingOverlay.innerHTML = `
        <div class="text-center">
            <i class="fas fa-spinner spinner text-4xl text-blue-500 mb-4"></i>
            <p>Switching to ${quality}...</p>
        </div>
    `;
    
    setTimeout(() => {
        loadingOverlay.style.display = 'none';
        if (wasPlaying) {
            videoPlayer.play();
        }
    }, 1000);
}

function toggleFullscreen() {
    const videoContainer = document.getElementById('video-container');
    
    if (!document.fullscreenElement) {
        videoContainer.requestFullscreen().catch(err => {
            console.error('Error attempting to enable fullscreen:', err);
        });
    } else {
        document.exitFullscreen();
    }
}

function togglePlayPause() {
    if (videoPlayer.paused) {
        videoPlayer.play();
    } else {
        videoPlayer.pause();
    }
}

function seekBackward() {
    videoPlayer.currentTime = Math.max(0, videoPlayer.currentTime - 10);
}

function seekForward() {
    videoPlayer.currentTime = Math.min(videoPlayer.duration, videoPlayer.currentTime + 10);
}

function increaseVolume() {
    videoPlayer.volume = Math.min(1, videoPlayer.volume + 0.1);
}

function decreaseVolume() {
    videoPlayer.volume = Math.max(0, videoPlayer.volume - 0.1);
}

function updateProgress() {
    if (videoPlayer.duration) {
        const progress = (videoPlayer.currentTime / videoPlayer.duration) * 100;
        // Update progress bar if it exists
        const progressFill = document.querySelector('.progress-fill');
        if (progressFill) {
            progressFill.style.width = progress + '%';
        }
    }
}

function updateVolumeDisplay() {
    const volumeFill = document.querySelector('.volume-fill');
    if (volumeFill) {
        volumeFill.style.width = (videoPlayer.volume * 100) + '%';
    }
}

// Utility functions
function getMovieStreamUrl(movieId) {
    // In a real implementation, this would return actual streaming URLs
    // For now, returning sample URLs based on movie ID
    const sampleUrls = [
        'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4',
        'https://sample-videos.com/video123/mp4/480/big_buck_bunny_480p_1mb.mp4',
        'https://www.w3schools.com/html/mov_bbb.mp4'
    ];
    
    // Use movie ID to determine which sample video to show
    const index = parseInt(movieId) % sampleUrls.length;
    return sampleUrls[index];
}

function getSportsStreamUrl(eventId) {
    // In a real implementation, this would return actual streaming URLs for sports
    // For now, returning a sample live stream
    return 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4';
}

// Navigation functions
function openMovieDetails(movieId) {
    window.location.href = `movies.html?movie=${movieId}`;
}

// Prevent context menu on video
document.addEventListener('contextmenu', function(e) {
    if (e.target.tagName === 'VIDEO') {
        e.preventDefault();
    }
});

// Handle page visibility change
document.addEventListener('visibilitychange', function() {
    if (document.hidden && videoPlayer && !videoPlayer.paused) {
        // Optionally pause video when tab is not visible
        // videoPlayer.pause();
    }
});

// Handle beforeunload to clean up
window.addEventListener('beforeunload', function() {
    if (videoPlayer) {
        videoPlayer.pause();
        videoPlayer.src = '';
    }
});