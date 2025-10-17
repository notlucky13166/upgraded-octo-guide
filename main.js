// Lukie Streams Main JavaScript
tconst TMDB_API_KEY = 'af9948790c4e5a90eadd97d97530a9c1';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

async function initializeApp() {
    try {
        // Animate hero elements
        animateHeroElements();
        
        // Load featured content
        await loadFeaturedMovies();
        await loadLiveSports();
        
        // Initialize scroll animations
        initializeScrollAnimations();
        
        // Animate stats
        animateStats();
        
    } catch (error) {
        console.error('Error initializing app:', error);
    }
}

function animateHeroElements() {
    // Animate hero title
    anime({
        targets: '#hero-title',
        opacity: [0, 1],
        translateY: [50, 0],
        duration: 1000,
        easing: 'easeOutExpo',
        delay: 300
    });
    
    // Animate hero subtitle
    anime({
        targets: '#hero-subtitle',
        opacity: [0, 1],
        translateY: [30, 0],
        duration: 800,
        easing: 'easeOutExpo',
        delay: 600
    });
}

async function loadFeaturedMovies() {
    try {
        const response = await fetch(`${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&page=1`);
        const data = await response.json();
        
        const moviesGrid = document.getElementById('featured-movies');
        const movies = data.results.slice(0, 12);
        
        moviesGrid.innerHTML = movies.map(movie => `
            <div class="movie-card cursor-pointer" onclick="openMovieDetails(${movie.id})">
                <div class="relative">
                    <img src="${movie.poster_path ? TMDB_IMAGE_BASE_URL + movie.poster_path : 'https://via.placeholder.com/200x300?text=No+Image'}" 
                         alt="${movie.title}" 
                         class="w-full rounded-lg aspect-[2/3] object-cover">
                    <div class="absolute top-2 right-2 bg-black bg-opacity-70 rounded px-2 py-1 text-xs">
                        <i class="fas fa-star text-yellow-400 mr-1"></i>
                        ${movie.vote_average.toFixed(1)}
                    </div>
                </div>
                <div class="mt-3">
                    <h3 class="font-semibold text-sm line-clamp-2">${movie.title}</h3>
                    <p class="text-xs text-gray-400 mt-1">${new Date(movie.release_date).getFullYear()}</p>
                </div>
            </div>
        `).join('');
        
        // Animate movie cards
        anime({
            targets: '.movie-card',
            opacity: [0, 1],
            translateY: [30, 0],
            duration: 600,
            easing: 'easeOutExpo',
            delay: anime.stagger(100, {start: 800})
        });
        
    } catch (error) {
        console.error('Error loading featured movies:', error);
        document.getElementById('featured-movies').innerHTML = '<p class="text-gray-400">Failed to load movies. Please try again later.</p>';
    }
}

async function loadLiveSports() {
    try {
        // Mock sports data since we don't have a real sports API
        const mockSports = [
            {
                id: 1,
                title: "Premier League: Manchester United vs Liverpool",
                sport: "football",
                status: "live",
                time: "65'",
                team1: { name: "Manchester United", logo: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
                team2: { name: "Liverpool", logo: "🔴" },
                score: "2-1"
            },
            {
                id: 2,
                title: "NBA: Lakers vs Warriors",
                sport: "basketball",
                status: "live",
                time: "Q3 8:45",
                team1: { name: "LA Lakers", logo: "🟡" },
                team2: { name: "Golden State Warriors", logo: "🔵" },
                score: "78-82"
            },
            {
                id: 3,
                title: "Tennis: Wimbledon Final",
                sport: "tennis",
                status: "upcoming",
                time: "15:30",
                team1: { name: "Novak Djokovic", logo: "🎾" },
                team2: { name: "Carlos Alcaraz", logo: "🎾" },
                score: "vs"
            },
            {
                id: 4,
                title: "Cricket: India vs Australia",
                sport: "cricket",
                status: "live",
                time: "Day 2",
                team1: { name: "India", logo: "🇮🇳" },
                team2: { name: "Australia", logo: "🇦🇺" },
                score: "245-3"
            },
            {
                id: 5,
                title: "Boxing: Heavyweight Championship",
                sport: "boxing",
                status: "upcoming",
                time: "20:00",
                team1: { name: "Tyson Fury", logo: "🥊" },
                team2: { name: "Oleksandr Usyk", logo: "🥊" },
                score: "vs"
            },
            {
                id: 6,
                title: "Champions League: Real Madrid vs Bayern",
                sport: "football",
                status: "upcoming",
                time: "21:00",
                team1: { name: "Real Madrid", logo: "⚪" },
                team2: { name: "Bayern Munich", logo: "🔴" },
                score: "vs"
            }
        ];
        
        const sportsGrid = document.getElementById('live-sports');
        
        sportsGrid.innerHTML = mockSports.map(event => `
            <div class="sport-card glass-effect rounded-lg p-6 cursor-pointer" onclick="openSportsStream(${event.id})">
                <div class="flex items-center justify-between mb-4">
                    <span class="match-status status-${event.status}">
                        ${event.status === 'live' ? '● LIVE' : event.status.toUpperCase()}
                    </span>
                    <span class="text-sm text-gray-400">${event.time}</span>
                </div>
                
                <h3 class="font-semibold mb-4 text-sm line-clamp-2">${event.title}</h3>
                
                <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-3">
                        <span class="text-2xl">${event.team1.logo}</span>
                        <div>
                            <div class="font-medium text-sm">${event.team1.name}</div>
                            ${event.status === 'live' ? `<div class="text-xs text-gray-400">${event.score.split('-')[0]}</div>` : ''}
                        </div>
                    </div>
                    
                    <div class="text-lg font-bold">${event.score}</div>
                    
                    <div class="flex items-center space-x-3">
                        <div class="text-right">
                            <div class="font-medium text-sm">${event.team2.name}</div>
                            ${event.status === 'live' ? `<div class="text-xs text-gray-400">${event.score.split('-')[1]}</div>` : ''}
                        </div>
                        <span class="text-2xl">${event.team2.logo}</span>
                    </div>
                </div>
                
                ${event.status === 'live' ? `
                    <div class="mt-4 pt-4 border-t border-gray-700">
                        <div class="flex items-center justify-center text-green-400">
                            <div class="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                            Watch Live
                        </div>
                    </div>
                ` : ''}
            </div>
        `).join('');
        
        // Animate sports cards
        anime({
            targets: '.sport-card',
            opacity: [0, 1],
            translateY: [30, 0],
            duration: 600,
            easing: 'easeOutExpo',
            delay: anime.stagger(100, {start: 1000})
        });
        
    } catch (error) {
        console.error('Error loading live sports:', error);
        document.getElementById('live-sports').innerHTML = '<p class="text-gray-400">Failed to load sports events. Please try again later.</p>';
    }
}

function initializeScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.scroll-reveal').forEach(el => {
        observer.observe(el);
    });
}

function animateStats() {
    const stats = [
        { id: 'movie-count', target: 10000, suffix: '+' },
        { id: 'sports-count', target: 500, suffix: '+' },
        { id: 'users-count', target: 1000000, suffix: '+' },
        { id: 'quality-text', target: 4, suffix: 'K' }
    ];
    
    stats.forEach((stat, index) => {
        setTimeout(() => {
            animateCounter(stat.id, stat.target, stat.suffix);
        }, 1500 + (index * 200));
    });
}

function animateCounter(elementId, target, suffix) {
    const element = document.getElementById(elementId);
    const duration = 2000;
    const start = performance.now();
    
    function updateCounter(currentTime) {
        const elapsed = currentTime - start;
        const progress = Math.min(elapsed / duration, 1);
        
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const current = Math.floor(easeOutQuart * target);
        
        if (target >= 1000000) {
            element.textContent = (current / 1000000).toFixed(1) + 'M' + suffix;
        } else if (target >= 1000) {
            element.textContent = Math.floor(current / 1000) + 'K' + suffix;
        } else {
            element.textContent = current + suffix;
        }
        
        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        }
    }
    
    requestAnimationFrame(updateCounter);
}

// Global functions for navigation
function openMovieDetails(movieId) {
    window.location.href = `movies.html?movie=${movieId}`;
}

function openSportsStream(eventId) {
    window.location.href = `sports.html?event=${eventId}`;
}

// Add smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add loading states for better UX
function showLoading(element) {
    element.innerHTML = `
        <div class="flex items-center justify-center py-12">
            <i class="fas fa-spinner fa-spin text-2xl text-blue-500 mr-3"></i>
            <span>Loading...</span>
        </div>
    `;
}

function hideLoading(element) {
    element.innerHTML = '';
}

// Error handling for API calls
function handleApiError(error, element, message = 'Failed to load content. Please try again later.') {
    console.error('API Error:', error);
    element.innerHTML = `
        <div class="text-center py-12">
            <i class="fas fa-exclamation-triangle text-3xl text-red-500 mb-4"></i>
            <p class="text-gray-400">${message}</p>
        </div>
    `;
}