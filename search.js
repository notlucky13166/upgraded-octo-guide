// Search page JavaScript
const TMDB_API_KEY = 'af9948790c4e5a90eadd97d97530a9c1';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';
const STREAMED_PK_BASE_URL = 'https://streamed.pk/api';

let currentSearchType = 'all';
let currentQuery = '';
let currentPage = 1;
let totalResults = 0;
let searchResults = [];

// Initialize the search page
document.addEventListener('DOMContentLoaded', function() {
    initializeSearchPage();
});

async function initializeSearchPage() {
    try {
        setupSearchEventListeners();
        
        // Check for search query in URL
        const urlParams = new URLSearchParams(window.location.search);
        const query = urlParams.get('q');
        if (query) {
            document.getElementById('main-search').value = query;
            currentQuery = query;
            await performSearch();
        }
        
    } catch (error) {
        console.error('Error initializing search page:', error);
    }
}

function setupSearchEventListeners() {
    // Search type buttons
    document.querySelectorAll('.search-type-btn').forEach(button => {
        button.addEventListener('click', function() {
            // Update active button
            document.querySelectorAll('.search-type-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            this.classList.add('active');
            
            const type = this.id.replace('search-', '');
            currentSearchType = type;
            
            if (currentQuery) {
                performSearch();
            }
        });
    });
    
    // Main search input
    const searchInput = document.getElementById('main-search');
    let searchTimeout;
    
    searchInput.addEventListener('input', function() {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            currentQuery = this.value.trim();
            currentPage = 1;
            if (currentQuery) {
                performSearch();
            } else {
                clearResults();
            }
        }, 500);
    });
    
    // Search button
    document.getElementById('search-btn').addEventListener('click', function() {
        currentQuery = searchInput.value.trim();
        currentPage = 1;
        if (currentQuery) {
            performSearch();
        }
    });
    
    // Quick filters
    document.querySelectorAll('.quick-filter').forEach(button => {
        button.addEventListener('click', function() {
            const filter = this.dataset.filter;
            applyQuickFilter(filter);
        });
    });
    
    // Results sort
    document.getElementById('results-sort').addEventListener('change', function() {
        sortResults(this.value);
    });
    
    // Load more results
    document.getElementById('load-more-results').addEventListener('click', function() {
        if (currentPage < Math.ceil(totalResults / 20)) {
            currentPage++;
            performSearch(true);
        }
    });
    
    // Enter key in search input
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            currentQuery = this.value.trim();
            currentPage = 1;
            if (currentQuery) {
                performSearch();
            }
        }
    });
}

async function performSearch(append = false) {
    if (!currentQuery) return;
    
    const resultsGrid = document.getElementById('results-grid');
    const loadingState = document.getElementById('loading-state');
    const noResults = document.getElementById('no-results');
    
    if (!append) {
        loadingState.classList.remove('hidden');
        noResults.classList.add('hidden');
        resultsGrid.innerHTML = '';
    }
    
    try {
        let allResults = [];
        
        // Search movies if type is 'all' or 'movies'
        if (currentSearchType === 'all' || currentSearchType === 'movies') {
            try {
                const movieResults = await searchMovies(currentQuery, currentPage);
                allResults.push(...movieResults.map(item => ({ ...item, type: 'movie' })));
            } catch (error) {
                console.warn('Error searching movies:', error);
            }
        }
        
        // Search sports if type is 'all' or 'sports'
        if (currentSearchType === 'all' || currentSearchType === 'sports') {
            try {
                const sportsResults = await searchSports(currentQuery);
                allResults.push(...sportsResults.map(item => ({ ...item, type: 'sport' })));
            } catch (error) {
                console.warn('Error searching sports:', error);
            }
        }
        
        // Combine and sort results
        allResults = allResults.sort((a, b) => {
            // Prioritize live content
            if (a.type === 'sport' && a.status === 'live') return -1;
            if (b.type === 'sport' && b.status === 'live') return 1;
            
            // Then by popularity/rating
            if (a.popularity && b.popularity) return b.popularity - a.popularity;
            if (a.vote_average && b.vote_average) return b.vote_average - a.vote_average;
            
            return 0;
        });
        
        if (!append) {
            searchResults = allResults;
            totalResults = allResults.length;
        } else {
            searchResults.push(...allResults);
        }
        
        loadingState.classList.add('hidden');
        
        if (searchResults.length === 0) {
            noResults.classList.remove('hidden');
            document.getElementById('load-more-results').style.display = 'none';
        } else {
            displaySearchResults(searchResults, append);
            updateResultsCount();
        }
        
    } catch (error) {
        console.error('Error performing search:', error);
        loadingState.classList.add('hidden');
        noResults.classList.remove('hidden');
        document.getElementById('load-more-results').style.display = 'none';
    }
}

async function searchMovies(query, page = 1) {
    const response = await fetch(`${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&page=${page}`);
    const data = await response.json();
    return data.results;
}

async function searchSports(query) {
    try {
        // Search through available sports
        const sports = ['football', 'basketball', 'tennis', 'cricket', 'boxing'];
        const allEvents = [];
        
        for (const sport of sports) {
            try {
                const response = await fetch(`${STREAMED_PK_BASE_URL}/matches/${sport}`);
                if (response.ok) {
                    const data = await response.json();
                    if (Array.isArray(data)) {
                        // Filter events based on search query
                        const filteredEvents = data.filter(event => 
                            event.title?.toLowerCase().includes(query.toLowerCase()) ||
                            event.home_team?.toLowerCase().includes(query.toLowerCase()) ||
                            event.away_team?.toLowerCase().includes(query.toLowerCase())
                        );
                        allEvents.push(...filteredEvents);
                    }
                }
            } catch (sportError) {
                console.warn(`Error searching ${sport}:`, sportError);
            }
        }
        
        return allEvents;
        
    } catch (error) {
        console.error('Error searching sports:', error);
        return [];
    }
}

function displaySearchResults(results, append = false) {
    const resultsGrid = document.getElementById('results-grid');
    
    if (!append) {
        resultsGrid.innerHTML = '';
    }
    
    const resultsHTML = results.map(item => {
        if (item.type === 'movie') {
            return createMovieResultCard(item);
        } else if (item.type === 'sport') {
            return createSportsResultCard(item);
        }
        return '';
    }).join('');
    
    if (append) {
        resultsGrid.insertAdjacentHTML('beforeend', resultsHTML);
    } else {
        resultsGrid.innerHTML = resultsHTML;
    }
    
    // Animate new cards
    const newCards = resultsGrid.querySelectorAll('.result-card');
    const startIndex = append ? newCards.length - results.length : 0;
    
    anime({
        targets: Array.from(newCards).slice(startIndex),
        opacity: [0, 1],
        translateY: [30, 0],
        duration: 600,
        easing: 'easeOutExpo',
        delay: anime.stagger(100)
    });
    
    // Show/hide load more button
    const loadMoreBtn = document.getElementById('load-more-results');
    loadMoreBtn.style.display = currentPage < Math.ceil(totalResults / 20) ? 'block' : 'none';
}

function createMovieResultCard(movie) {
    return `
        <div class="result-card glass-effect rounded-lg overflow-hidden cursor-pointer" onclick="openMovieDetails(${movie.id})">
            <div class="relative">
                <img src="${movie.poster_path ? TMDB_IMAGE_BASE_URL + movie.poster_path : 'https://via.placeholder.com/300x450?text=No+Image'}" 
                     alt="${movie.title}" 
                     class="w-full aspect-[2/3] object-cover">
                <div class="absolute top-2 right-2 bg-black bg-opacity-70 rounded px-2 py-1 text-xs">
                    <i class="fas fa-star text-yellow-400 mr-1"></i>
                    ${movie.vote_average?.toFixed(1) || 'N/A'}
                </div>
                <div class="absolute top-2 left-2 bg-blue-600 text-white rounded px-2 py-1 text-xs">
                    <i class="fas fa-film mr-1"></i>Movie
                </div>
            </div>
            <div class="p-4">
                <h3 class="font-semibold text-lg mb-2 line-clamp-2">${movie.title}</h3>
                <p class="text-gray-400 text-sm mb-2">${new Date(movie.release_date).getFullYear()}</p>
                <p class="text-gray-300 text-sm line-clamp-3">${movie.overview || 'No description available.'}</p>
            </div>
        </div>
    `;
}

function createSportsResultCard(event) {
    const statusClass = event.status === 'live' ? 'status-live' : 
                       event.status === 'upcoming' ? 'status-upcoming' : 'status-finished';
    
    const scoreDisplay = event.status === 'live' ? `${event.home_score || 0}-${event.away_score || 0}` : 'vs';
    
    const sportEmojis = {
        football: '⚽',
        basketball: '🏀',
        tennis: '🎾',
        cricket: '🏏',
        boxing: '🥊'
    };
    
    return `
        <div class="result-card glass-effect rounded-lg overflow-hidden cursor-pointer" onclick="openSportsEvent('${event.id}')">
            <div class="p-4">
                <div class="flex items-center justify-between mb-3">
                    <span class="match-status ${statusClass}">
                        ${event.status === 'live' ? '● LIVE' : event.status.toUpperCase()}
                    </span>
                    <div class="flex items-center space-x-2">
                        <span class="text-lg">${sportEmojis[event.sport] || '🏆'}</span>
                        <span class="text-xs text-gray-400">${event.time || ''}</span>
                    </div>
                </div>
                
                <h3 class="font-semibold text-lg mb-3 line-clamp-2">${event.title || 'Sports Event'}</h3>
                
                <div class="flex items-center justify-between mb-3">
                    <div class="text-center flex-1">
                        <div class="font-medium">${event.home_team || 'Team 1'}</div>
                        ${event.status === 'live' ? `<div class="text-sm text-gray-400">${event.home_score || 0}</div>` : ''}
                    </div>
                    
                    <div class="text-xl font-bold mx-4">${scoreDisplay}</div>
                    
                    <div class="text-center flex-1">
                        <div class="font-medium">${event.away_team || 'Team 2'}</div>
                        ${event.status === 'live' ? `<div class="text-sm text-gray-400">${event.away_score || 0}</div>` : ''}
                    </div>
                </div>
                
                <div class="flex items-center justify-center text-xs text-gray-400">
                    <i class="fas fa-trophy mr-1"></i>
                    ${event.sport?.charAt(0).toUpperCase() + event.sport?.slice(1) || 'Sports'} Event
                </div>
            </div>
        </div>
    `;
}

function updateResultsCount() {
    const countElement = document.getElementById('results-count');
    countElement.textContent = `${totalResults} result${totalResults !== 1 ? 's' : ''}`;
}

function clearResults() {
    document.getElementById('results-grid').innerHTML = '';
    document.getElementById('results-count').textContent = '0 results';
    document.getElementById('load-more-results').style.display = 'none';
}

async function applyQuickFilter(filter) {
    let filterResults = [];
    
    switch (filter) {
        case 'trending':
            if (currentSearchType === 'all' || currentSearchType === 'movies') {
                try {
                    const response = await fetch(`${TMDB_BASE_URL}/trending/movie/day?api_key=${TMDB_API_KEY}`);
                    const data = await response.json();
                    filterResults = data.results.map(item => ({ ...item, type: 'movie' }));
                } catch (error) {
                    console.error('Error fetching trending movies:', error);
                }
            }
            break;
            
        case 'new':
            if (currentSearchType === 'all' || currentSearchType === 'movies') {
                try {
                    const response = await fetch(`${TMDB_BASE_URL}/movie/now_playing?api_key=${TMDB_API_KEY}`);
                    const data = await response.json();
                    filterResults = data.results.map(item => ({ ...item, type: 'movie' }));
                } catch (error) {
                    console.error('Error fetching new movies:', error);
                }
            }
            break;
            
        case 'live':
            if (currentSearchType === 'all' || currentSearchType === 'sports') {
                try {
                    const sports = ['football', 'basketball', 'tennis', 'cricket', 'boxing'];
                    for (const sport of sports) {
                        try {
                            const response = await fetch(`${STREAMED_PK_BASE_URL}/matches/${sport}`);
                            if (response.ok) {
                                const data = await response.json();
                                if (Array.isArray(data)) {
                                    const liveEvents = data.filter(event => event.status === 'live');
                                    filterResults.push(...liveEvents.map(item => ({ ...item, type: 'sport' })));
                                }
                            }
                        } catch (sportError) {
                            console.warn(`Error fetching live ${sport}:`, sportError);
                        }
                    }
                } catch (error) {
                    console.error('Error fetching live sports:', error);
                }
            }
            break;
            
        case 'top-rated':
            if (currentSearchType === 'all' || currentSearchType === 'movies') {
                try {
                    const response = await fetch(`${TMDB_BASE_URL}/movie/top_rated?api_key=${TMDB_API_KEY}`);
                    const data = await response.json();
                    filterResults = data.results.map(item => ({ ...item, type: 'movie' }));
                } catch (error) {
                    console.error('Error fetching top rated movies:', error);
                }
            }
            break;
    }
    
    searchResults = filterResults;
    totalResults = filterResults.length;
    displaySearchResults(searchResults);
    updateResultsCount();
}

function sortResults(sortBy) {
    let sortedResults = [...searchResults];
    
    switch (sortBy) {
        case 'relevance':
            // Keep original order
            break;
        case 'newest':
            sortedResults.sort((a, b) => {
                if (a.type === 'movie' && b.type === 'movie') {
                    return new Date(b.release_date) - new Date(a.release_date);
                }
                if (a.type === 'sport' && b.type === 'sport') {
                    return new Date(b.start_time) - new Date(a.start_time);
                }
                return 0;
            });
            break;
        case 'rating':
            sortedResults.sort((a, b) => {
                if (a.type === 'movie' && b.type === 'movie') {
                    return b.vote_average - a.vote_average;
                }
                return 0;
            });
            break;
        case 'alphabetical':
            sortedResults.sort((a, b) => {
                const titleA = a.title || a.home_team || '';
                const titleB = b.title || b.home_team || '';
                return titleA.localeCompare(titleB);
            });
            break;
    }
    
    displaySearchResults(sortedResults);
}

// Navigation functions
function openMovieDetails(movieId) {
    window.location.href = `movies.html?movie=${movieId}`;
}

function openSportsEvent(eventId) {
    window.location.href = `sports.html?event=${eventId}`;
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Focus search with Ctrl/Cmd + K
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('main-search').focus();
    }
    
    // Clear search with Escape
    if (e.key === 'Escape') {
        const searchInput = document.getElementById('main-search');
        if (searchInput.value) {
            searchInput.value = '';
            clearResults();
        }
    }
});

// Add smooth scrolling
document.documentElement.style.scrollBehavior = 'smooth';