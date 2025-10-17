// Movies page JavaScript
const TMDB_API_KEY = 'af9948790c4e5a90eadd97d97530a9c1';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

let currentPage = 1;
let currentGenre = 'all';
let currentSort = 'popularity.desc';
let currentQuery = '';
let totalPages = 1;

// Initialize the movies page
document.addEventListener('DOMContentLoaded', function() {
    initializeMoviesPage();
});

async function initializeMoviesPage() {
    try {
        // Load genres
        await loadGenres();
        
        // Load initial movies
        await loadMovies();
        
        // Setup event listeners
        setupEventListeners();
        
        // Check for movie ID in URL
        const urlParams = new URLSearchParams(window.location.search);
        const movieId = urlParams.get('movie');
        if (movieId) {
            openMovieModal(movieId);
        }
        
    } catch (error) {
        console.error('Error initializing movies page:', error);
    }
}

async function loadGenres() {
    try {
        const response = await fetch(`${TMDB_BASE_URL}/genre/movie/list?api_key=${TMDB_API_KEY}`);
        const data = await response.json();
        
        const genreFilters = document.getElementById('genre-filters');
        
        data.genres.forEach(genre => {
            const button = document.createElement('button');
            button.className = 'genre-filter px-4 py-2 rounded-lg border border-gray-600 hover:border-blue-500 transition-all';
            button.textContent = genre.name;
            button.dataset.genre = genre.id;
            button.onclick = () => filterByGenre(genre.id);
            
            genreFilters.appendChild(button);
        });
        
    } catch (error) {
        console.error('Error loading genres:', error);
    }
}

async function loadMovies(append = false) {
    const moviesGrid = document.getElementById('movies-grid');
    const loadMoreBtn = document.getElementById('load-more');
    
    if (!append) {
        showLoading(moviesGrid);
    }
    
    try {
        let url = `${TMDB_BASE_URL}/discover/movie?api_key=${TMDB_API_KEY}&page=${currentPage}&sort_by=${currentSort}`;
        
        if (currentGenre !== 'all') {
            url += `&with_genres=${currentGenre}`;
        }
        
        if (currentQuery) {
            url = `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(currentQuery)}&page=${currentPage}&sort_by=${currentSort}`;
        }
        
        const response = await fetch(url);
        const data = await response.json();
        
        totalPages = data.total_pages;
        
        const movies = data.results;
        
        if (!append) {
            moviesGrid.innerHTML = '';
        }
        
        if (movies.length === 0) {
            moviesGrid.innerHTML = '<p class="text-gray-400 col-span-full text-center py-12">No movies found.</p>';
            loadMoreBtn.style.display = 'none';
            return;
        }
        
        const moviesHTML = movies.map(movie => `
            <div class="movie-card cursor-pointer" onclick="openMovieModal(${movie.id})">
                <div class="relative">
                    <img src="${movie.poster_path ? TMDB_IMAGE_BASE_URL + movie.poster_path : 'https://via.placeholder.com/200x300?text=No+Image'}" 
                         alt="${movie.title}" 
                         class="w-full rounded-lg aspect-[2/3] object-cover">
                    <div class="absolute top-2 right-2 bg-black bg-opacity-70 rounded px-2 py-1 text-xs">
                        <i class="fas fa-star text-yellow-400 mr-1"></i>
                        ${movie.vote_average.toFixed(1)}
                    </div>
                    ${movie.adult ? '<div class="absolute top-2 left-2 bg-red-600 text-white rounded px-2 py-1 text-xs">18+</div>' : ''}
                </div>
                <div class="mt-3">
                    <h3 class="font-semibold text-sm line-clamp-2">${movie.title}</h3>
                    <p class="text-xs text-gray-400 mt-1">${new Date(movie.release_date).getFullYear()}</p>
                </div>
            </div>
        `).join('');
        
        if (append) {
            moviesGrid.insertAdjacentHTML('beforeend', moviesHTML);
        } else {
            moviesGrid.innerHTML = moviesHTML;
        }
        
        // Update movie count
        document.getElementById('movie-count').textContent = data.total_results;
        
        // Show/hide load more button
        loadMoreBtn.style.display = currentPage < totalPages ? 'block' : 'none';
        
        // Animate new cards
        const newCards = moviesGrid.querySelectorAll('.movie-card');
        const startIndex = append ? newCards.length - movies.length : 0;
        
        anime({
            targets: Array.from(newCards).slice(startIndex),
            opacity: [0, 1],
            translateY: [30, 0],
            duration: 600,
            easing: 'easeOutExpo',
            delay: anime.stagger(100)
        });
        
    } catch (error) {
        console.error('Error loading movies:', error);
        if (!append) {
            handleApiError(error, moviesGrid);
        }
        loadMoreBtn.style.display = 'none';
    }
}

function setupEventListeners() {
    // Search functionality
    const searchInput = document.getElementById('movie-search');
    let searchTimeout;
    
    searchInput.addEventListener('input', function() {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            currentQuery = this.value;
            currentPage = 1;
            loadMovies();
        }, 500);
    });
    
    // Sort functionality
    document.getElementById('sort-select').addEventListener('change', function() {
        currentSort = this.value;
        currentPage = 1;
        loadMovies();
    });
    
    // Load more button
    document.getElementById('load-more').addEventListener('click', function() {
        if (currentPage < totalPages) {
            currentPage++;
            loadMovies(true);
        }
    });
    
    // Modal close functionality
    document.getElementById('close-modal').addEventListener('click', closeMovieModal);
    document.getElementById('movie-modal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeMovieModal();
        }
    });
    
    // Watch now button
    document.getElementById('watch-now').addEventListener('click', function() {
        const movieId = this.dataset.movieId;
        if (movieId) {
            window.location.href = `player.html?movie=${movieId}`;
        }
    });
}

function filterByGenre(genreId) {
    // Update active genre button
    document.querySelectorAll('.genre-filter').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-genre="${genreId}"]`).classList.add('active');
    
    currentGenre = genreId;
    currentPage = 1;
    loadMovies();
}

async function openMovieModal(movieId) {
    const modal = document.getElementById('movie-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalPoster = document.getElementById('modal-poster');
    const modalReleaseDate = document.getElementById('modal-release-date');
    const modalRating = document.getElementById('modal-rating');
    const modalGenres = document.getElementById('modal-genres');
    const modalOverview = document.getElementById('modal-overview');
    const watchNowBtn = document.getElementById('watch-now');
    
    try {
        const response = await fetch(`${TMDB_BASE_URL}/movie/${movieId}?api_key=${TMDB_API_KEY}`);
        const movie = await response.json();
        
        modalTitle.textContent = movie.title;
        modalPoster.src = movie.poster_path ? TMDB_IMAGE_BASE_URL + movie.poster_path : 'https://via.placeholder.com/400x600?text=No+Image';
        modalPoster.alt = movie.title;
        modalReleaseDate.textContent = new Date(movie.release_date).toLocaleDateString();
        modalRating.innerHTML = `<i class="fas fa-star text-yellow-400 mr-1"></i>${movie.vote_average.toFixed(1)}/10`;
        modalGenres.textContent = movie.genres.map(g => g.name).join(', ');
        modalOverview.textContent = movie.overview;
        watchNowBtn.dataset.movieId = movieId;
        
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        
        // Animate modal
        anime({
            targets: modal.querySelector('.glass-effect'),
            opacity: [0, 1],
            scale: [0.8, 1],
            duration: 300,
            easing: 'easeOutExpo'
        });
        
    } catch (error) {
        console.error('Error loading movie details:', error);
        alert('Failed to load movie details. Please try again.');
    }
}

function closeMovieModal() {
    const modal = document.getElementById('movie-modal');
    
    anime({
        targets: modal.querySelector('.glass-effect'),
        opacity: [1, 0],
        scale: [1, 0.8],
        duration: 200,
        easing: 'easeInExpo',
        complete: () => {
            modal.classList.add('hidden');
            document.body.style.overflow = 'auto';
        }
    });
}

// Utility functions
function showLoading(element) {
    element.innerHTML = `
        <div class="flex items-center justify-center py-12 col-span-full">
            <i class="fas fa-spinner fa-spin text-2xl text-blue-500 mr-3"></i>
            <span>Loading...</span>
        </div>
    `;
}

function handleApiError(error, element, message = 'Failed to load content. Please try again later.') {
    console.error('API Error:', error);
    element.innerHTML = `
        <div class="text-center py-12 col-span-full">
            <i class="fas fa-exclamation-triangle text-3xl text-red-500 mb-4"></i>
            <p class="text-gray-400">${message}</p>
        </div>
    `;
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Close modal with Escape key
    if (e.key === 'Escape') {
        const modal = document.getElementById('movie-modal');
        if (!modal.classList.contains('hidden')) {
            closeMovieModal();
        }
    }
    
    // Focus search with Ctrl/Cmd + K
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('movie-search').focus();
    }
});

// Add smooth scrolling for better UX
document.documentElement.style.scrollBehavior = 'smooth';