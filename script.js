// TMDB API configuration
const TMDB_API_KEY = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIxODJhOTExYWM0NmRhMWI2Y2FlYzdmNDA2OGM2MjZjMyIsIm5iZiI6MTc1NTM4OTA2MC4zMjQsInN1YiI6IjY4YTExYzg0NTk4MTY3Nzc4MjYzMjIwMSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.4Lvj1pPBfssYphjKdFnZG8pPDJBD1kjvwduJuPjF2cc';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_V4_BASE_URL = 'https://api.themoviedb.org/4';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

// Movie data will be fetched from TMDB API
let movies = [];
let currentPage = 1;
let totalPages = 0;

// Global variables
let currentCardIndex = 0;
let isDragging = false;
let startX = 0;
let startY = 0;
let currentX = 0;
let currentY = 0;
let yesCount = 0;
let nopeCount = 0;
let allMovies = []; // Store all fetched movies
let filteredMovies = []; // Store filtered movies
let currentFilters = {
    genre: '',
    yearMin: 1900,
    yearMax: new Date().getFullYear(),
    ratingMin: 0,
    ratingMax: 10
};
let currentContentType = 'movie'; // 'movie', 'tv', or 'both'
let allContent = []; // Store all content (movies + TV shows)

// DOM elements
const cardStack = document.getElementById('cardStack');
const yesBtn = document.getElementById('yesBtn');
const nopeBtn = document.getElementById('nopeBtn');
const infoBtn = document.getElementById('infoBtn');
const yesCountEl = document.getElementById('yesCount');
const nopeCountEl = document.getElementById('nopeCount');
const modal = document.getElementById('movieModal');
const closeModal = document.getElementById('closeModal');

// Filter elements
const filterToggle = document.getElementById('filterToggle');
const filterContent = document.getElementById('filterContent');
const genreFilter = document.getElementById('genreFilter');
const yearMin = document.getElementById('yearMin');
const yearMax = document.getElementById('yearMax');
const yearMinValue = document.getElementById('yearMinValue');
const yearMaxValue = document.getElementById('yearMaxValue');
const ratingMin = document.getElementById('ratingMin');
const ratingMax = document.getElementById('ratingMax');
const ratingMinValue = document.getElementById('ratingMinValue');
const ratingMaxValue = document.getElementById('ratingMaxValue');
const applyFilters = document.getElementById('applyFilters');
const clearFilters = document.getElementById('clearFilters');
const sideFilterPanel = document.getElementById('sideFilterPanel');
const container = document.querySelector('.container');

// Content type elements
const movieBtn = document.getElementById('movieBtn');
const tvBtn = document.getElementById('tvBtn');
const bothBtn = document.getElementById('bothBtn');

// Update filter stats
function updateFilterStats() {
    const filteredCountEl = document.getElementById('filteredCount');
    const totalCountEl = document.getElementById('totalCount');
    
    if (filteredCountEl && totalCountEl) {
        filteredCountEl.textContent = filteredMovies.length;
        totalCountEl.textContent = allMovies.length;
    }
    
    // Update active filter count
    updateActiveFilterCount();
}

// Update active filter count display
function updateActiveFilterCount() {
    const activeFilterCountEl = document.getElementById('activeFilterCount');
    if (activeFilterCountEl) {
        let activeCount = 0;
        if (currentFilters.genre) activeCount++;
        if (currentFilters.yearMin !== 1900) activeCount++;
        if (currentFilters.yearMax !== new Date().getFullYear()) activeCount++;
        if (currentFilters.ratingMin !== 0) activeCount++;
        if (currentFilters.ratingMax !== 10) activeCount++;
        
        if (activeCount > 0) {
            activeFilterCountEl.textContent = `(${activeCount})`;
            activeFilterCountEl.style.display = 'inline';
        } else {
            activeFilterCountEl.style.display = 'none';
        }
    }
}

// Switch content type (Movies, TV Shows, or Both)
async function switchContentType(contentType) {
    if (contentType === currentContentType) return;
    
    console.log(`Switching content type from ${currentContentType} to ${contentType}`);
    
    // Update active button state
    document.querySelectorAll('.content-type-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-type="${contentType}"]`).classList.add('active');
    
    // Update current content type
    currentContentType = contentType;
    
    // Reset to first page
    currentPage = 1;
    currentCardIndex = 0;
    
    // Clear existing content
    allMovies = [];
    allContent = [];
    filteredMovies = [];
    
    // Fetch new content based on type
    if (contentType === 'movie') {
        await fetchMoviesFromTMDB();
    } else if (contentType === 'tv') {
        await fetchTVShowsFromTMDB();
    } else if (contentType === 'both') {
        await fetchBothContentFromTMDB();
    }
    
    // Reset filters
    clearCurrentFilters();
    
    // Update stats
    updateStats();
    updateFilterStats();
}

// Initialize the app
async function init() {
    const isConnected = await testTMDBConnection();
    if (isConnected) {
        fetchMoviesFromTMDB();
    } else {
        showErrorState('Failed to connect to TMDB API. Please check your API key.');
    }
    setupEventListeners();
    updateStats();
    
    // Initialize side panel state
    sideFilterPanel.classList.remove('collapsed');
    container.classList.remove('filter-panel-collapsed');
}

// TMDB API functions
async function testTMDBConnection() {
    try {
        console.log('Testing TMDB connection...');
        
        // Try a simple endpoint first
        const testResponse = await fetch(`${TMDB_BASE_URL}/configuration`, {
            headers: {
                'Authorization': `Bearer ${TMDB_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });
        
        console.log('Test Response Status:', testResponse.status);
        const testData = await testResponse.json();
        console.log('Test Response Data:', testData);
        
        return testResponse.status === 200;
    } catch (error) {
        console.error('TMDB Connection Test Failed:', error);
        return false;
    }
}

async function fetchMoviesFromTMDB() {
    try {
        showLoadingState();
        
        // Try method 1: Bearer token with v3 API
        let response = await fetch(`${TMDB_BASE_URL}/movie/popular?page=${currentPage}&language=en-US`, {
            headers: {
                'Authorization': `Bearer ${TMDB_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });
        
        console.log('API Response Status:', response.status);
        console.log('API Response Headers:', response.headers);
        
        let data = await response.json();
        console.log('API Response Data:', data);
        
        // If first method fails, try method 2: Bearer token with v4 API
        if (response.status !== 200 || !data.results) {
            console.log('Trying v4 API...');
            response = await fetch(`${TMDB_V4_BASE_URL}/movie/popular?page=${currentPage}&language=en-US`, {
                headers: {
                    'Authorization': `Bearer ${TMDB_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            });
            
            console.log('V4 API Response Status:', response.status);
            data = await response.json();
            console.log('V4 API Response Data:', data);
        }
        
        // If both methods fail, try method 3: Query parameter (old method)
        if (response.status !== 200 || !data.results) {
            console.log('Trying query parameter method...');
            response = await fetch(`${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&page=${currentPage}&language=en-US`);
            
            console.log('Query Param API Response Status:', response.status);
            data = await response.json();
            console.log('Query Param API Response Data:', data);
        }
        
        if (data.results && data.results.length > 0) {
            // Transform TMDB data to our format
            movies = data.results.map(movie => ({
                id: movie.id,
                title: movie.title,
                year: new Date(movie.release_date).getFullYear(),
                rating: movie.vote_average,
                genre: movie.genre_ids.join(', '), // We'll get actual genre names later
                poster: movie.poster_path ? `${TMDB_IMAGE_BASE_URL}${movie.poster_path}` : null,
                description: movie.overview || 'No description available.',
                cast: 'Cast information not available in basic API response.',
                release_date: movie.release_date,
                vote_count: movie.vote_count,
                popularity: movie.popularity,
                original_language: movie.original_language
            }));
            
            totalPages = data.total_pages;
            currentPage = data.page;
            
            // Store all movies and initialize filtered movies
            allMovies = [...movies];
            filteredMovies = [...movies];
            
            // Fetch genre information for better display
            await fetchGenres();
            
            // Update genre names in movies
            updateMovieGenres();
            
            // Populate filter options
            populateFilterOptions();
            
            createMovieCards();
            setupSwipeEvents();
        } else {
            console.error('API Response:', data);
            if (data.status_message) {
                showErrorState(`API Error: ${data.status_message}`);
            } else {
                showErrorState('No movies found in response');
            }
        }
    } catch (error) {
        console.error('Error fetching movies:', error);
        showErrorState(`Failed to load movies: ${error.message}`);
    }
}

async function fetchGenres() {
    try {
        // Try method 1: Bearer token with v3 API
        let response = await fetch(`${TMDB_BASE_URL}/genre/movie/list?language=en-US`, {
            headers: {
                'Authorization': `Bearer ${TMDB_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });
        
        let data = await response.json();
        
        // If first method fails, try method 2: Query parameter
        if (response.status !== 200 || !data.genres) {
            response = await fetch(`${TMDB_BASE_URL}/genre/movie/list?api_key=${TMDB_API_KEY}&language=en-US`);
            data = await response.json();
        }
        
        if (data.genres) {
            window.movieGenres = data.genres.reduce((acc, genre) => {
                acc[genre.id] = genre.name;
                return acc;
            }, {});
        }
    } catch (error) {
        console.error('Error fetching genres:', error);
    }
}

function updateMovieGenres() {
    if (window.movieGenres) {
        movies.forEach(movie => {
            // Convert genre IDs to names if available
            if (movie.genre && typeof movie.genre === 'string' && movie.genre.includes(',')) {
                const genreIds = movie.genre.split(',').map(id => parseInt(id.trim()));
                const genreNames = genreIds.map(id => window.movieGenres[id]).filter(Boolean);
                movie.genre = genreNames.join(', ') || 'Unknown Genre';
            }
        });
        
        // Also update allMovies and filteredMovies arrays
        allMovies = [...movies];
        filteredMovies = [...movies];
    }
}

async function fetchMoreMovies() {
    if (currentPage < totalPages) {
        currentPage++;
        await fetchMoreMoviesFromTMDB();
    }
}

async function fetchMoreMoviesFromTMDB() {
    try {
        // Fetch more movies without showing loading state
        let response = await fetch(`${TMDB_BASE_URL}/movie/popular?page=${currentPage}&language=en-US`, {
            headers: {
                'Authorization': `Bearer ${TMDB_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });
        
        let data = await response.json();
        
        // If first method fails, try method 2: Query parameter
        if (response.status !== 200 || !data.results) {
            response = await fetch(`${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&page=${currentPage}&language=en-US`);
            data = await response.json();
        }
        
        if (data.results && data.results.length > 0) {
            // Transform new TMDB data to our format
            const newMovies = data.results.map(movie => ({
                id: movie.id,
                title: movie.title,
                year: new Date(movie.release_date).getFullYear(),
                rating: movie.vote_average,
                genre: movie.genre_ids.join(', '), // We'll get actual genre names later
                poster: movie.poster_path ? `${TMDB_IMAGE_BASE_URL}${movie.poster_path}` : null,
                description: movie.overview || 'No description available.',
                cast: 'Cast information not available in basic API response.',
                release_date: movie.release_date,
                vote_count: movie.vote_count,
                popularity: movie.popularity,
                original_language: movie.original_language
            }));
            
            totalPages = data.total_pages;
            currentPage = data.page;
            
            // Update genre names in new movies
            if (window.movieGenres) {
                newMovies.forEach(movie => {
                    if (movie.genre && typeof movie.genre === 'string' && movie.genre.includes(',')) {
                        const genreIds = movie.genre.split(',').map(id => parseInt(id.trim()));
                        const genreNames = genreIds.map(id => window.movieGenres[id]).filter(Boolean);
                        movie.genre = genreNames.join(', ') || 'Unknown Genre';
                    }
                });
            }
            
            // Append new movies to existing ones (avoid duplicates)
            const existingIds = new Set(allMovies.map(m => m.id));
            const uniqueNewMovies = newMovies.filter(movie => !existingIds.has(movie.id));
            
            allMovies = [...allMovies, ...uniqueNewMovies];
            
            // Re-apply current filters to the updated movie list
            if (hasActiveFilters()) {
                filterMovies();
            } else {
                filteredMovies = [...allMovies];
            }
            
            console.log(`Added ${uniqueNewMovies.length} new movies. Total: ${allMovies.length}`);
        }
    } catch (error) {
        console.error('Error fetching more movies:', error);
    }
}

async function loadMoreMovies() {
    if (currentPage < totalPages) {
        currentPage++;
        currentCardIndex = 0; // Reset card index but keep counts
        await fetchMoreMoviesFromTMDB();
    }
}

function showLoadingState() {
    cardStack.innerHTML = `
        <div class="loading">
            <div class="spinner"></div>
            <div>Loading movies from TMDB...</div>
        </div>
    `;
}

function showErrorState(message) {
    cardStack.innerHTML = `
        <div class="loading">
            <div style="color: #ff6b6b; font-size: 2rem; margin-bottom: 20px;">⚠️</div>
            <div style="color: white; margin-bottom: 20px;">${message}</div>
            <button onclick="fetchMoviesFromTMDB()" style="
                background: linear-gradient(135deg, #4ecdc4, #44a08d);
                color: white;
                border: none;
                padding: 15px 30px;
                border-radius: 25px;
                font-size: 1.1rem;
                cursor: pointer;
                transition: all 0.3s ease;
            " onmouseover="this.style.transform='translateY(-3px)'" onmouseout="this.style.transform='translateY(0)'">
                Try Again
            </button>
        </div>
    `;
}

// Create movie cards
function createMovieCards() {
    cardStack.innerHTML = '';
    
    // Create cards for the next few movies
    for (let i = 0; i < Math.min(3, filteredMovies.length - currentCardIndex); i++) {
        const movie = filteredMovies[currentCardIndex + i];
        const card = createMovieCard(movie, i);
        cardStack.appendChild(card);
    }
}

// Create a single movie card
function createMovieCard(movie, index) {
    const card = document.createElement('div');
    card.className = 'movie-card';
    card.style.zIndex = filteredMovies.length - index;
    
    // Generate star rating
    const stars = '★'.repeat(Math.floor(movie.rating / 2)) + '☆'.repeat(5 - Math.floor(movie.rating / 2));
    
    // Add media type indicator
    const mediaTypeIcon = movie.media_type === 'tv' ? '📺' : '🎬';
    const mediaTypeText = movie.media_type === 'tv' ? 'TV Show' : 'Movie';
    const additionalInfo = movie.media_type === 'tv' && movie.seasons ? 
        `<p class="movie-seasons" style="color: #888; font-size: 0.8rem; margin-top: 4px;">
            ${movie.seasons} season${movie.seasons > 1 ? 's' : ''}${movie.episodes ? ` • ${movie.episodes} episode${movie.episodes > 1 ? 's' : ''}` : ''}
        </p>` : '';
    
    card.innerHTML = `
        <div class="movie-poster">
            <div class="media-type-badge" style="
                position: absolute;
                top: 10px;
                right: 10px;
                background: rgba(0,0,0,0.8);
                color: white;
                padding: 5px 10px;
                border-radius: 15px;
                font-size: 0.8rem;
                font-weight: 600;
                z-index: 2;
            ">${mediaTypeIcon} ${mediaTypeText}</div>
            <img src="${movie.poster || `https://via.placeholder.com/400x600/cccccc/666666?text=${encodeURIComponent(movie.title)}`}" alt="${movie.title}" onerror="this.src='https://via.placeholder.com/400x600/cccccc/666666?text=${encodeURIComponent(movie.title)}'">
        </div>
        <div class="movie-info">
            <h3 class="movie-title">${movie.title}</h3>
            <p class="movie-year">${movie.year}</p>
            <div class="movie-rating">
                <span class="stars">${stars}</span>
                <span class="rating-text">${movie.rating}/10</span>
            </div>
            <p class="movie-genre">${movie.genre}</p>
            <p class="movie-votes" style="color: #888; font-size: 0.8rem; margin-top: 8px;">
                ${movie.vote_count ? `${movie.vote_count} votes` : ''}
            </p>
            ${additionalInfo}
        </div>
    `;
    
    // Store movie data on the card
    card.dataset.movieId = movie.id;
    
    return card;
}

// Setup event listeners
function setupEventListeners() {
    // Button clicks
    yesBtn.addEventListener('click', () => swipeRight());
    nopeBtn.addEventListener('click', () => swipeLeft());
    infoBtn.addEventListener('click', showMovieInfo);
    
    // Modal close
    closeModal.addEventListener('click', () => modal.style.display = 'none');
    window.addEventListener('click', (e) => {
        if (e.target === modal) modal.style.display = 'none';
    });
    
    // Filter events
    setupFilterEvents();
    
    // Touch and mouse events for swiping
    setupSwipeEvents();
}

// Setup filter events
function setupFilterEvents() {
    // Filter toggle
    filterToggle.addEventListener('click', toggleFilterPanel);
    
    // Content type buttons
    movieBtn.addEventListener('click', () => switchContentType('movie'));
    tvBtn.addEventListener('click', () => switchContentType('tv'));
    bothBtn.addEventListener('click', () => switchContentType('both'));
    
    // Year sliders
    yearMin.addEventListener('input', updateYearDisplay);
    yearMax.addEventListener('input', updateYearDisplay);
    
    // Rating sliders
    ratingMin.addEventListener('input', updateRatingDisplay);
    ratingMax.addEventListener('input', updateRatingDisplay);
    
    // Filter buttons
    applyFilters.addEventListener('click', applyCurrentFilters);
    clearFilters.addEventListener('click', clearCurrentFilters);
}

// Toggle filter panel
function toggleFilterPanel() {
    sideFilterPanel.classList.toggle('collapsed');
    container.classList.toggle('filter-panel-collapsed');
    
    // Update toggle button icon
    const icon = filterToggle.querySelector('i');
    if (sideFilterPanel.classList.contains('collapsed')) {
        icon.className = 'fas fa-chevron-right';
    } else {
        icon.className = 'fas fa-chevron-left';
    }
}

// Update year display
function updateYearDisplay() {
    yearMinValue.textContent = yearMin.value;
    yearMaxValue.textContent = yearMax.value;
}

// Update rating display
function updateRatingDisplay() {
    ratingMinValue.textContent = ratingMin.value;
    ratingMaxValue.textContent = ratingMax.value;
}

// Populate filter options
function populateFilterOptions() {
    // Populate genre filter
    if (window.movieGenres) {
        console.log('Available genres:', window.movieGenres);
        genreFilter.innerHTML = '<option value="">All Genres</option>';
        Object.values(window.movieGenres).forEach(genre => {
            const option = document.createElement('option');
            option.value = genre;
            option.textContent = genre;
            genreFilter.appendChild(option);
        });
        console.log('Genre filter populated with options:', genreFilter.options.length - 1, 'genres');
    } else {
        console.log('No genres available yet');
    }
    
    // Set year range defaults
    const currentYear = new Date().getFullYear();
    yearMin.max = currentYear;
    yearMax.max = currentYear;
    yearMin.value = 1900;
    yearMax.value = currentYear;
    updateYearDisplay();
}

// Apply current filters
function applyCurrentFilters() {
    currentFilters.genre = genreFilter.value;
    currentFilters.yearMin = parseInt(yearMin.value);
    currentFilters.yearMax = parseInt(yearMax.value);
    currentFilters.ratingMin = parseFloat(ratingMin.value);
    currentFilters.ratingMax = parseFloat(ratingMax.value);
    
    // Filter movies
    filterMovies();
    
    // Reset card index and show filtered movies
    currentCardIndex = 0;
    createMovieCards();
    setupSwipeEvents();
    updateStats();
    
    // Show success message
    showFilterSuccess();
}

// Clear current filters
function clearCurrentFilters() {
    genreFilter.value = '';
    
    // Reset year range
    const currentYear = new Date().getFullYear();
    yearMin.value = 1900;
    yearMax.value = currentYear;
    updateYearDisplay();
    
    // Reset rating range
    ratingMin.value = 0;
    ratingMax.value = 10;
    updateRatingDisplay();
    
    currentFilters = {
        genre: '',
        yearMin: 1900,
        yearMax: currentYear,
        ratingMin: 0,
        ratingMax: 10
    };
    
    // Reset to all movies
    filteredMovies = [...allMovies];
    currentCardIndex = 0;
    createMovieCards();
    setupSwipeEvents();
    updateStats();
    
    // Show success message
    showFilterSuccess();
}

// Check if any filters are currently active
function hasActiveFilters() {
    return currentFilters.genre || 
           currentFilters.yearMin !== 1900 || 
           currentFilters.yearMax !== new Date().getFullYear() || 
           currentFilters.ratingMin !== 0 || 
           currentFilters.ratingMax !== 10;
}

// Filter movies based on current filters
function filterMovies() {
    console.log('Applying filters:', currentFilters);
    console.log('Sample movie genres:', allMovies.slice(0, 3).map(m => ({ title: m.title, genre: m.genre })));
    
    filteredMovies = allMovies.filter(movie => {
        // Genre filter - make it case-insensitive and more flexible
        if (currentFilters.genre) {
            const movieGenres = movie.genre.toLowerCase();
            const filterGenre = currentFilters.genre.toLowerCase();
            
            // Check if the movie has the selected genre
            if (!movieGenres.includes(filterGenre)) {
                console.log(`Movie "${movie.title}" excluded: genre "${movie.genre}" doesn't include "${currentFilters.genre}"`);
                return false;
            }
        }
        
        // Year range filter
        if (movie.year < currentFilters.yearMin || movie.year > currentFilters.yearMax) {
            return false;
        }
        
        // Rating filter
        if (movie.rating < currentFilters.ratingMin || movie.rating > currentFilters.ratingMax) {
            return false;
        }
        
        return true;
    });
    
    console.log(`Filtered ${allMovies.length} movies to ${filteredMovies.length} movies`);
    console.log('Filtered movies:', filteredMovies.map(m => ({ title: m.title, genre: m.genre })));
    
    // Update filter stats
    updateFilterStats();
    
    // If no movies found, show a helpful message
    if (filteredMovies.length === 0) {
        console.log('No movies found with current filters. Available genres in movies:', 
            [...new Set(allMovies.map(m => m.genre).flatMap(g => g.split(', ')))]);
    }
}

// Show filter success message
function showFilterSuccess() {
    const message = document.createElement('div');
    message.className = 'filter-message';
    message.textContent = `Showing ${filteredMovies.length} movies`;
    message.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #4ecdc4, #44a08d);
        color: white;
        padding: 15px 25px;
        border-radius: 25px;
        font-weight: 600;
        z-index: 1000;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(message);
    
    setTimeout(() => {
        message.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => message.remove(), 300);
    }, 2000);
}

// Setup swipe events
function setupSwipeEvents() {
    const cards = document.querySelectorAll('.movie-card');
    
    cards.forEach(card => {
        // Touch events
        card.addEventListener('touchstart', handleTouchStart);
        card.addEventListener('touchmove', handleTouchMove);
        card.addEventListener('touchend', handleTouchEnd);
        
        // Mouse events
        card.addEventListener('mousedown', handleMouseDown);
        card.addEventListener('mousemove', handleMouseMove);
        card.addEventListener('mouseup', handleMouseUp);
        card.addEventListener('mouseleave', handleMouseUp);
    });
}

// Touch event handlers
function handleTouchStart(e) {
    const touch = e.touches[0];
    startX = touch.clientX;
    startY = touch.clientY;
    isDragging = true;
    
    const card = e.currentTarget;
    card.classList.add('swiping');
}

function handleTouchMove(e) {
    if (!isDragging) return;
    
    const touch = e.touches[0];
    currentX = touch.clientX;
    currentY = touch.clientY;
    
    const card = e.currentTarget;
    const deltaX = currentX - startX;
    const deltaY = currentY - startY;
    
    // Apply transform
    const rotation = deltaX * 0.1;
    card.style.transform = `translate(calc(-50% + ${deltaX}px), calc(-50% + ${deltaY}px)) rotate(${rotation}deg)`;
}

function handleTouchEnd(e) {
    if (!isDragging) return;
    
    const card = e.currentTarget;
    const deltaX = currentX - startX;
    const deltaY = currentY - startY;
    
    // Determine swipe direction
    if (Math.abs(deltaX) > 100 || Math.abs(deltaY) > 100) {
        if (deltaX > 0) {
            swipeRight(card);
        } else {
            swipeLeft(card);
        }
    } else {
        // Reset card position
        card.style.transform = 'translate(-50%, -50%)';
    }
    
    card.classList.remove('swiping');
    isDragging = false;
}

// Mouse event handlers
function handleMouseDown(e) {
    startX = e.clientX;
    startY = e.clientY;
    isDragging = true;
    
    const card = e.currentTarget;
    card.classList.add('swiping');
}

function handleMouseMove(e) {
    if (!isDragging) return;
    
    currentX = e.clientX;
    currentY = e.clientY;
    
    const card = e.currentTarget;
    const deltaX = currentX - startX;
    const deltaY = currentY - startY;
    
    // Apply transform
    const rotation = deltaX * 0.1;
    card.style.transform = `translate(calc(-50% + ${deltaX}px), calc(-50% + ${deltaY}px)) rotate(${rotation}deg)`;
}

function handleMouseUp(e) {
    if (!isDragging) return;
    
    const card = e.currentTarget;
    const deltaX = currentX - startX;
    const deltaY = currentY - startY;
    
    // Determine swipe direction
    if (Math.abs(deltaX) > 100 || Math.abs(deltaY) > 100) {
        if (deltaX > 0) {
            swipeRight(card);
        } else {
            swipeLeft(card);
        }
    } else {
        // Reset card position
        card.style.transform = 'translate(-50%, -50%)';
    }
    
    card.classList.remove('swiping');
    isDragging = false;
}

// Swipe right (like)
function swipeRight(card = null) {
    const targetCard = card || document.querySelector('.movie-card');
    if (!targetCard) return;
    
    targetCard.classList.add('swipe-right');
    yesCount++;
    
    setTimeout(() => {
        nextCard();
    }, 300);
}

// Swipe left (pass)
function swipeLeft(card = null) {
    const targetCard = card || document.querySelector('.movie-card');
    if (!targetCard) return;
    
    targetCard.classList.add('swipe-left');
    nopeCount++;
    
    setTimeout(() => {
        nextCard();
    }, 300);
}

// Move to next card
async function nextCard() {
    currentCardIndex++;
    
    // If we're running low on movies, fetch more
    if (currentCardIndex >= filteredMovies.length - 5 && currentPage < totalPages) {
        await fetchMoreMovies();
    }
    
    if (currentCardIndex >= filteredMovies.length) {
        // All movies have been swiped
        showEndMessage();
        return;
    }
    
    createMovieCards();
    setupSwipeEvents();
    updateStats();
}

// Show movie info modal
function showMovieInfo() {
    const currentMovie = filteredMovies[currentCardIndex];
    if (!currentMovie) return;
    
    // Populate modal
    document.getElementById('modalPoster').src = currentMovie.poster || `https://via.placeholder.com/400x600/cccccc/666666?text=${encodeURIComponent(currentMovie.title)}`;
    document.getElementById('modalTitle').textContent = currentMovie.title;
    document.getElementById('modalYear').textContent = currentMovie.year;
    document.getElementById('modalRating').textContent = `${currentMovie.rating}/10`;
    document.getElementById('modalGenre').textContent = currentMovie.genre;
    document.getElementById('modalDescription').textContent = currentMovie.description;
    document.getElementById('modalCast').textContent = currentMovie.cast;
    
    // Populate additional info
    document.getElementById('modalVoteCount').textContent = `Votes: ${currentMovie.vote_count || 'N/A'}`;
    document.getElementById('modalPopularity').textContent = `Popularity: ${Math.round(currentMovie.popularity || 0)}`;
    document.getElementById('modalLanguage').textContent = `Language: ${(currentMovie.original_language || 'N/A').toUpperCase()}`;
    
    // Add TV show specific info if available
    if (currentMovie.media_type === 'tv') {
        const tvInfo = document.createElement('div');
        tvInfo.className = 'tv-info';
        tvInfo.innerHTML = `
            <h4>TV Show Info:</h4>
            <p>Seasons: ${currentMovie.seasons || 'N/A'}</p>
            <p>Episodes: ${currentMovie.episodes || 'N/A'}</p>
        `;
        document.querySelector('.movie-details').appendChild(tvInfo);
    }
    
    // Show modal
    modal.style.display = 'block';
}

// Update statistics
function updateStats() {
    yesCountEl.textContent = yesCount;
    nopeCountEl.textContent = nopeCount;
    
    // Update page info if element exists
    const pageInfoEl = document.getElementById('pageInfo');
    if (pageInfoEl) {
        pageInfoEl.textContent = `${currentPage}/${totalPages || 1}`;
    }
}

// Show end message
function showEndMessage() {
    cardStack.innerHTML = `
        <div class="loading">
            <div class="spinner"></div>
            <div>
                <h2 style="color: white; margin-bottom: 20px;">You've seen all the movies!</h2>
                <p style="color: white; opacity: 0.8;">You liked ${yesCount} movies and passed on ${nopeCount} movies.</p>
                <div style="display: flex; gap: 15px; justify-content: center; flex-wrap: wrap;">
                    <button onclick="resetApp()" style="
                        background: linear-gradient(135deg, #4ecdc4, #44a08d);
                        color: white;
                        border: none;
                        padding: 15px 30px;
                        border-radius: 25px;
                        font-size: 1.1rem;
                        cursor: pointer;
                        transition: all 0.3s ease;
                    " onmouseover="this.style.transform='translateY(-3px)'" onmouseout="this.style.transform='translateY(0)'">
                        Start Over
                    </button>
                    ${currentPage < totalPages ? `
                        <button onclick="loadMoreMovies()" style="
                            background: linear-gradient(135deg, #ff9ff3, #f368e0);
                            color: white;
                            border: none;
                            padding: 15px 30px;
                            border-radius: 25px;
                            font-size: 1.1rem;
                            cursor: pointer;
                            transition: all 0.3s ease;
                        " onmouseover="this.style.transform='translateY(-3px)'" onmouseout="this.style.transform='translateY(0)'">
                            Load More Movies
                        </button>
                    ` : ''}
                </div>
            </div>
        </div>
    `;
}

// Reset the app
function resetApp() {
    currentCardIndex = 0;
    yesCount = 0;
    nopeCount = 0;
    currentPage = 1;
    totalPages = 0;
    fetchMoviesFromTMDB();
    updateStats();
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    switch(e.key) {
        case 'ArrowLeft':
            e.preventDefault();
            swipeLeft();
            break;
        case 'ArrowRight':
            e.preventDefault();
            swipeRight();
            break;
        case 'i':
        case 'I':
            e.preventDefault();
            showMovieInfo();
            break;
    }
});

// Enhanced swipe functions with indicators
const originalSwipeRight = swipeRight;
const originalSwipeLeft = swipeLeft;

swipeRight = function(card = null) {
    showSwipeIndicator('right');
    originalSwipeRight(card);
};

swipeLeft = function(card = null) {
    showSwipeIndicator('left');
    originalSwipeLeft(card);
};

// Add some visual feedback for swipes
function showSwipeIndicator(direction) {
    const indicator = document.createElement('div');
    indicator.className = `swipe-indicator ${direction}`;
    indicator.textContent = direction === 'left' ? 'NOPE!' : 'LIKE!';
    
    document.body.appendChild(indicator);
    
    // Show indicator
    setTimeout(() => indicator.classList.add('show'), 100);
    
    // Remove indicator
    setTimeout(() => {
        indicator.classList.remove('show');
        setTimeout(() => indicator.remove(), 300);
    }, 1000);
}

// Fetch TV shows from TMDB
async function fetchTVShowsFromTMDB() {
    try {
        showLoadingState();
        
        // Try method 1: Bearer token with v3 API
        let response = await fetch(`${TMDB_BASE_URL}/tv/popular?page=${currentPage}&language=en-US`, {
            headers: {
                'Authorization': `Bearer ${TMDB_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });
        
        let data = await response.json();
        
        // If first method fails, try method 2: Query parameter
        if (response.status !== 200 || !data.results) {
            response = await fetch(`${TMDB_BASE_URL}/tv/popular?api_key=${TMDB_API_KEY}&page=${currentPage}&language=en-US`);
            data = await response.json();
        }
        
        if (data.results && data.results.length > 0) {
            // Transform TMDB TV data to our format
            movies = data.results.map(show => ({
                id: show.id,
                title: show.name,
                year: new Date(show.first_air_date).getFullYear(),
                rating: show.vote_average,
                genre: show.genre_ids.join(', '),
                poster: show.poster_path ? `${TMDB_IMAGE_BASE_URL}${show.poster_path}` : null,
                description: show.overview || 'No description available.',
                cast: 'Cast information not available in basic API response.',
                release_date: show.first_air_date,
                vote_count: show.vote_count,
                popularity: show.popularity,
                original_language: show.original_language,
                media_type: 'tv',
                seasons: show.number_of_seasons,
                episodes: show.number_of_episodes
            }));
            
            totalPages = data.total_pages;
            currentPage = data.page;
            
            // Store all content and initialize filtered content
            allMovies = [...movies];
            allContent = [...movies];
            filteredMovies = [...movies];
            
            // Fetch genre information for better display
            await fetchGenres();
            
            // Update genre names in content
            updateMovieGenres();
            
            // Populate filter options
            populateFilterOptions();
            
            createMovieCards();
            setupSwipeEvents();
        } else {
            console.error('TV API Response:', data);
            if (data.status_message) {
                showErrorState(`API Error: ${data.status_message}`);
            } else {
                showErrorState('No TV shows found in response');
            }
        }
    } catch (error) {
        console.error('Error fetching TV shows:', error);
        showErrorState(`Failed to load TV shows: ${error.message}`);
    }
}

// Fetch both movies and TV shows
async function fetchBothContentFromTMDB() {
    try {
        showLoadingState();
        
        // Fetch movies and TV shows in parallel
        const [movieResponse, tvResponse] = await Promise.all([
            fetch(`${TMDB_BASE_URL}/movie/popular?page=${currentPage}&language=en-US`, {
                headers: {
                    'Authorization': `Bearer ${TMDB_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            }),
            fetch(`${TMDB_BASE_URL}/tv/popular?page=${currentPage}&language=en-US`, {
                headers: {
                    'Authorization': `Bearer ${TMDB_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            })
        ]);
        
        const movieData = await movieResponse.json();
        const tvData = await tvResponse.json();
        
        let allResults = [];
        
        // Transform movies
        if (movieData.results) {
            const movies = movieData.results.map(movie => ({
                id: `movie_${movie.id}`,
                title: movie.title,
                year: new Date(movie.release_date).getFullYear(),
                rating: movie.vote_average,
                genre: movie.genre_ids.join(', '),
                poster: movie.poster_path ? `${TMDB_IMAGE_BASE_URL}${movie.poster_path}` : null,
                description: movie.overview || 'No description available.',
                cast: 'Cast information not available in basic API response.',
                release_date: movie.release_date,
                vote_count: movie.vote_count,
                popularity: movie.popularity,
                original_language: movie.original_language,
                media_type: 'movie'
            }));
            allResults.push(...movies);
        }
        
        // Transform TV shows
        if (tvData.results) {
            const tvShows = tvData.results.map(show => ({
                id: `tv_${show.id}`,
                title: show.name,
                year: new Date(show.first_air_date).getFullYear(),
                rating: show.vote_average,
                genre: show.genre_ids.join(', '),
                poster: show.poster_path ? `${TMDB_IMAGE_BASE_URL}${show.poster_path}` : null,
                description: show.overview || 'No description available.',
                cast: 'Cast information not available in basic API response.',
                release_date: show.first_air_date,
                vote_count: show.vote_count,
                popularity: show.popularity,
                original_language: show.original_language,
                media_type: 'tv',
                seasons: show.number_of_seasons,
                episodes: show.number_of_episodes
            }));
            allResults.push(...tvShows);
        }
        
        // Sort by popularity
        allResults.sort((a, b) => b.popularity - a.popularity);
        
        if (allResults.length > 0) {
            movies = allResults;
            totalPages = Math.max(movieData.total_pages || 1, tvData.total_pages || 1);
            currentPage = 1;
            
            // Store all content and initialize filtered content
            allMovies = [...movies];
            allContent = [...movies];
            filteredMovies = [...movies];
            
            // Fetch genre information for better display
            await fetchGenres();
            
            // Update genre names in content
            updateMovieGenres();
            
            // Populate filter options
            populateFilterOptions();
            
            createMovieCards();
            setupSwipeEvents();
        } else {
            showErrorState('No content found');
        }
    } catch (error) {
        console.error('Error fetching both content:', error);
        showErrorState(`Failed to load content: ${error.message}`);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', init);