// Sports page JavaScript with Streamed.pk API integration
const STREAMED_PK_BASE_URL = 'https://streamed.pk/api';

let currentSport = 'all';
let sportsEvents = [];

// Initialize the sports page
document.addEventListener('DOMContentLoaded', function() {
    initializeSportsPage();
});

async function initializeSportsPage() {
    try {
        // Load sports events
        await loadSportsEvents();
        
        // Setup event listeners
        setupSportsEventListeners();
        
        // Check for event ID in URL
        const urlParams = new URLSearchParams(window.location.search);
        const eventId = urlParams.get('event');
        if (eventId) {
            openStreamModal(eventId);
        }
        
    } catch (error) {
        console.error('Error initializing sports page:', error);
    }
}

async function loadSportsEvents() {
    const sportsGrid = document.getElementById('sports-grid');
    
    showLoading(sportsGrid);
    
    try {
        // Try to fetch from Streamed.pk API first
        const events = await fetchSportsData();
        sportsEvents = events;
        
        if (events.length === 0) {
            sportsGrid.innerHTML = '<p class="text-gray-400 text-center py-12">No live events available at the moment.</p>';
            return;
        }
        
        displaySportsEvents(events);
        
    } catch (error) {
        console.error('Error loading sports events:', error);
        // Show error message but don't break the UI
        sportsGrid.innerHTML = '<p class="text-gray-400 text-center py-12">Unable to load live events. Please try again later.</p>';
    }
}

async function fetchSportsData() {
    try {
        // Fetch from Streamed.pk API
        const sports = ['football', 'basketball', 'tennis', 'cricket', 'boxing'];
        const allEvents = [];
        
        // Fetch events for each sport
        for (const sport of sports) {
            try {
                const response = await fetch(`${STREAMED_PK_BASE_URL}/matches/${sport}`);
                if (response.ok) {
                    const data = await response.json();
                    if (Array.isArray(data)) {
                        const sportEvents = data.map(event => ({
                            ...event,
                            sport: sport,
                            id: event.id || `${sport}-${event.home_team}-${event.away_team}-${Date.now()}`
                        }));
                        allEvents.push(...sportEvents);
                    }
                }
            } catch (sportError) {
                console.warn(`Failed to fetch ${sport} events:`, sportError);
                // Continue with other sports
            }
        }
        
        // If no data from API, return sample data for demonstration
        if (allEvents.length === 0) {
            return getSampleSportsData();
        }
        
        return allEvents;
        
    } catch (error) {
        console.error('Error fetching from Streamed.pk API:', error);
        // Return sample data as fallback
        return getSampleSportsData();
    }
}

function getSampleSportsData() {
    // This would be replaced with real data from the API
    return [
        {
            id: 'football-man_utd-liverpool-2024',
            title: "Premier League: Manchester United vs Liverpool",
            sport: "football",
            status: "live",
            time: "65'",
            home_team: "Manchester United",
            away_team: "Liverpool",
            home_score: 2,
            away_score: 1,
            start_time: new Date().toISOString(),
            sources: [
                { source: 'stream1', id: 'man_utd_liverpool_hd' },
                { source: 'stream2', id: 'man_utd_liverpool_sd' }
            ]
        },
        {
            id: 'basketball-lakers-warriors-2024',
            title: "NBA: Lakers vs Warriors",
            sport: "basketball",
            status: "live",
            time: "Q3 8:45",
            home_team: "LA Lakers",
            away_team: "Golden State Warriors",
            home_score: 78,
            away_score: 82,
            start_time: new Date().toISOString(),
            sources: [
                { source: 'stream1', id: 'lakers_warriors_hd' },
                { source: 'stream2', id: 'lakers_warriors_sd' }
            ]
        },
        {
            id: 'tennis-djokovic-alcaraz-2024',
            title: "Tennis: Wimbledon Final",
            sport: "tennis",
            status: "upcoming",
            time: "15:30",
            home_team: "Novak Djokovic",
            away_team: "Carlos Alcaraz",
            home_score: 0,
            away_score: 0,
            start_time: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
            sources: [
                { source: 'stream1', id: 'wimbledon_final_hd' }
            ]
        },
        {
            id: 'cricket-india-australia-2024',
            title: "Cricket: India vs Australia",
            sport: "cricket",
            status: "live",
            time: "Day 2",
            home_team: "India",
            away_team: "Australia",
            home_score: 245,
            away_score: 3,
            start_time: new Date().toISOString(),
            sources: [
                { source: 'stream1', id: 'india_australia_hd' },
                { source: 'stream2', id: 'india_australia_sd' }
            ]
        },
        {
            id: 'boxing-fury-usyk-2024',
            title: "Boxing: Heavyweight Championship",
            sport: "boxing",
            status: "upcoming",
            time: "20:00",
            home_team: "Tyson Fury",
            away_team: "Oleksandr Usyk",
            home_score: 0,
            away_score: 0,
            start_time: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(),
            sources: [
                { source: 'stream1', id: 'fury_usyk_hd' }
            ]
        },
        {
            id: 'football-real_madrid-bayern-2024',
            title: "Champions League: Real Madrid vs Bayern Munich",
            sport: "football",
            status: "upcoming",
            time: "21:00",
            home_team: "Real Madrid",
            away_team: "Bayern Munich",
            home_score: 0,
            away_score: 0,
            start_time: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
            sources: [
                { source: 'stream1', id: 'real_madrid_bayern_hd' }
            ]
        }
    ];
}

function displaySportsEvents(events) {
    const sportsGrid = document.getElementById('sports-grid');
    
    // Filter events based on current sport filter
    const filteredEvents = currentSport === 'all' 
        ? events 
        : events.filter(event => event.sport === currentSport);
    
    if (filteredEvents.length === 0) {
        sportsGrid.innerHTML = '<p class="text-gray-400 text-center py-12">No events found for the selected sport.</p>';
        return;
    }
    
    sportsGrid.innerHTML = filteredEvents.map(event => {
        const statusClass = event.status === 'live' ? 'status-live' : 
                           event.status === 'upcoming' ? 'status-upcoming' : 'status-finished';
        
        const scoreDisplay = event.status === 'live' ? `${event.home_score}-${event.away_score}` : 'vs';
        
        // Get sport emoji
        const sportEmojis = {
            football: '⚽',
            basketball: '🏀',
            tennis: '🎾',
            cricket: '🏏',
            boxing: '🥊'
        };
        
        return `
            <div class="sport-card glass-effect rounded-lg p-6 cursor-pointer" onclick="openStreamModal('${event.id}')">
                <div class="flex items-center justify-between mb-4">
                    <span class="match-status ${statusClass}">
                        ${event.status === 'live' ? '● LIVE' : event.status.toUpperCase()}
                    </span>
                    <div class="flex items-center space-x-2">
                        <span class="text-lg">${sportEmojis[event.sport] || '🏆'}</span>
                        <span class="text-sm text-gray-400">${event.time || formatTime(event.start_time)}</span>
                    </div>
                </div>
                
                <h3 class="font-semibold mb-4 text-sm line-clamp-2">${event.title}</h3>
                
                <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-3">
                        <div>
                            <div class="font-medium text-sm">${event.home_team}</div>
                            ${event.status === 'live' ? `<div class="text-xs text-gray-400">${event.home_score}</div>` : ''}
                        </div>
                    </div>
                    
                    <div class="text-lg font-bold">${scoreDisplay}</div>
                    
                    <div class="flex items-center space-x-3">
                        <div class="text-right">
                            <div class="font-medium text-sm">${event.away_team}</div>
                            ${event.status === 'live' ? `<div class="text-xs text-gray-400">${event.away_score}</div>` : ''}
                        </div>
                    </div>
                </div>
                
                ${event.status === 'live' && event.sources && event.sources.length > 0 ? `
                    <div class="mt-4 pt-4 border-t border-gray-700">
                        <div class="flex items-center justify-center text-green-400">
                            <div class="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                            Watch Live (${event.sources.length} streams)
                        </div>
                    </div>
                ` : ''}
                
                ${event.status === 'upcoming' ? `
                    <div class="mt-4 pt-4 border-t border-gray-700">
                        <div class="flex items-center justify-center text-blue-400">
                            <i class="fas fa-clock mr-2"></i>
                            ${formatStartTime(event.start_time)}
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
    
    // Animate sports cards
    anime({
        targets: '.sport-card',
        opacity: [0, 1],
        translateY: [30, 0],
        duration: 600,
        easing: 'easeOutExpo',
        delay: anime.stagger(100)
    });
}

function setupSportsEventListeners() {
    // Sport filter buttons
    document.querySelectorAll('.sport-filter').forEach(button => {
        button.addEventListener('click', function() {
            // Update active button
            document.querySelectorAll('.sport-filter').forEach(btn => {
                btn.classList.remove('active');
            });
            this.classList.add('active');
            
            currentSport = this.dataset.sport;
            displaySportsEvents(sportsEvents);
        });
    });
    
    // Refresh button
    document.getElementById('refresh-events').addEventListener('click', async function() {
        const button = this;
        const icon = button.querySelector('i');
        
        // Show loading state
        icon.classList.add('fa-spin');
        button.disabled = true;
        
        try {
            await loadSportsEvents();
        } finally {
            icon.classList.remove('fa-spin');
            button.disabled = false;
        }
    });
    
    // Stream modal close functionality
    document.getElementById('close-stream').addEventListener('click', closeStreamModal);
    document.getElementById('stream-modal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeStreamModal();
        }
    });
}

async function openStreamModal(eventId) {
    const event = sportsEvents.find(e => e.id === eventId);
    if (!event) {
        console.error('Event not found:', eventId);
        return;
    }
    
    const modal = document.getElementById('stream-modal');
    const streamTitle = document.getElementById('stream-title');
    const streamSource = document.getElementById('stream-source');
    const streamLoading = document.getElementById('stream-loading');
    const streamSport = document.getElementById('stream-sport');
    const streamStatus = document.getElementById('stream-status');
    const streamTime = document.getElementById('stream-time');
    
    // Set modal content
    streamTitle.textContent = event.title;
    streamSport.textContent = event.sport.charAt(0).toUpperCase() + event.sport.slice(1);
    streamStatus.textContent = event.status.charAt(0).toUpperCase() + event.status.slice(1);
    streamTime.textContent = event.time || formatTime(event.start_time);
    
    // Show loading state
    streamLoading.style.display = 'flex';
    
    try {
        // Try to get stream URL
        let streamUrl = '';
        if (event.sources && event.sources.length > 0) {
            // Use the first available source
            const source = event.sources[0];
            const streamResponse = await fetch(`${STREAMED_PK_BASE_URL}/stream/${source.source}/${source.id}`);
            if (streamResponse.ok) {
                const streamData = await streamResponse.json();
                streamUrl = streamData.url || streamData.stream_url || '';
            }
        }
        
        // If no stream URL from API, use a placeholder
        if (!streamUrl) {
            streamUrl = 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4';
        }
        
        // Set video source
        streamSource.src = streamUrl;
        
        // Show modal
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        
        // Initialize video player
        const videoPlayer = document.getElementById('stream-player');
        videoPlayer.addEventListener('loadeddata', function() {
            streamLoading.style.display = 'none';
        });
        
        videoPlayer.addEventListener('error', function() {
            streamLoading.innerHTML = `
                <div class="text-center text-white">
                    <i class="fas fa-exclamation-triangle text-2xl mb-2"></i>
                    <p>Unable to load stream. Please try again later.</p>
                </div>
            `;
        });
        
        // Animate modal
        anime({
            targets: modal.querySelector('.glass-effect'),
            opacity: [0, 1],
            scale: [0.8, 1],
            duration: 300,
            easing: 'easeOutExpo'
        });
        
    } catch (error) {
        console.error('Error opening stream:', error);
        streamLoading.innerHTML = `
            <div class="text-center text-white">
                <i class="fas fa-exclamation-triangle text-2xl mb-2"></i>
                <p>Unable to load stream. Please try again later.</p>
            </div>
        `;
    }
}

function closeStreamModal() {
    const modal = document.getElementById('stream-modal');
    const videoPlayer = document.getElementById('stream-player');
    
    // Stop video playback
    videoPlayer.pause();
    videoPlayer.src = '';
    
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
function formatTime(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatStartTime(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
    const now = new Date();
    const diff = date - now;
    
    if (diff < 0) return 'Started';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
        return `In ${hours}h ${minutes}m`;
    } else {
        return `In ${minutes}m`;
    }
}

function showLoading(element) {
    element.innerHTML = `
        <div class="flex items-center justify-center py-12">
            <i class="fas fa-spinner fa-spin text-2xl text-blue-500 mr-3"></i>
            <span>Loading events...</span>
        </div>
    `;
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Close modal with Escape key
    if (e.key === 'Escape') {
        const modal = document.getElementById('stream-modal');
        if (!modal.classList.contains('hidden')) {
            closeStreamModal();
        }
    }
});

// Auto-refresh live events every 30 seconds
setInterval(async () => {
    // Only refresh if we have live events
    const hasLiveEvents = sportsEvents.some(event => event.status === 'live');
    if (hasLiveEvents) {
        try {
            await loadSportsEvents();
        } catch (error) {
            console.error('Auto-refresh error:', error);
        }
    }
}, 30000); // 30 seconds