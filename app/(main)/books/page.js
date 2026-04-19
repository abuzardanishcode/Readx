'use client';

import { useState, useEffect } from 'react';
import BookCard from '@/components/BookCard';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';

export default function BooksPage() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [filtersLoading, setFiltersLoading] = useState(true);
  
  // Location states
  const [userLocation, setUserLocation] = useState(null);
  const [locationSource, setLocationSource] = useState(null); // 'browser', 'ip', or null
  const [locationPermission, setLocationPermission] = useState('prompt'); // 'prompt', 'granted', 'denied'
  const [locationLoading, setLocationLoading] = useState(false);
  const [sortedByLocation, setSortedByLocation] = useState(false);
  
  const [stats, setStats] = useState({
    totalBooks: 0,
    activeUsers: 0,
    totalExchanges: 0,
    totalCategories: 0
  });
  
  const [filterOptions, setFilterOptions] = useState({
    categories: [],
    listingTypes: [],
    conditions: []
  });
  
  const [filters, setFilters] = useState({
    category: '',
    listingType: '',
    condition: '',
    searchQuery: ''
  });

  // Request browser geolocation (most accurate)
  const requestBrowserLocation = () => {
    if (!navigator.geolocation) {
      console.warn('⚠️ Geolocation not supported by browser');
      setLocationPermission('denied');
      return Promise.reject('not_supported');
    }

    setLocationLoading(true);

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const location = { 
            latitude, 
            longitude,
            accuracy: position.coords.accuracy 
          };
          
          setUserLocation(location);
          setLocationSource('browser');
          setLocationPermission('granted');
          
          // Save to localStorage with timestamp
          localStorage.setItem('userLocation', JSON.stringify(location));
          localStorage.setItem('locationSource', 'browser');
          localStorage.setItem('locationTimestamp', Date.now().toString());
          
          setLocationLoading(false);
          console.log('✅ Browser location obtained:', location);
          resolve(location);
        },
        (error) => {
          console.error('❌ Browser location error:', error.message);
          setLocationPermission('denied');
          setLocationLoading(false);
          
          switch (error.code) {
            case error.PERMISSION_DENIED:
              console.log('User denied location permission - will use IP fallback');
              break;
            case error.POSITION_UNAVAILABLE:
              console.log('Location unavailable - will use IP fallback');
              break;
            case error.TIMEOUT:
              console.log('Location request timeout - will use IP fallback');
              break;
          }
          
          reject(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes cache
        }
      );
    });
  };

  // Get location from IP (server-side fallback)
  const getIPBasedLocation = async () => {
    setLocationLoading(true);
    
    try {
      console.log('📡 Fetching IP-based location...');
      
      // Call your API which will determine location server-side
      const res = await fetch('/api/geolocation/ip');
      const data = await res.json();
      
      if (data.success && data.location) {
        const location = {
          latitude: data.location.latitude,
          longitude: data.location.longitude,
          city: data.location.city,
          country: data.location.country
        };
        
        setUserLocation(location);
        setLocationSource('ip');
        
        // Save to localStorage
        localStorage.setItem('userLocation', JSON.stringify(location));
        localStorage.setItem('locationSource', 'ip');
        localStorage.setItem('locationTimestamp', Date.now().toString());
        
        console.log('✅ IP-based location obtained:', location);
        return location;
      } else {
        console.warn('⚠️ Could not determine location from IP');
        return null;
      }
    } catch (error) {
      console.error('❌ IP location error:', error);
      return null;
    } finally {
      setLocationLoading(false);
    }
  };

  // Initialize location (browser first, IP fallback)
  const initializeLocation = async () => {
    // Check localStorage first
    const savedLocation = localStorage.getItem('userLocation');
    const savedSource = localStorage.getItem('locationSource');
    const locationTimestamp = localStorage.getItem('locationTimestamp');
    
    if (savedLocation && locationTimestamp) {
      const hoursSinceLastUpdate = (Date.now() - parseInt(locationTimestamp)) / (1000 * 60 * 60);
      
      // Use saved location if less than 24 hours old
      if (hoursSinceLastUpdate < 24) {
        const location = JSON.parse(savedLocation);
        setUserLocation(location);
        setLocationSource(savedSource || 'browser');
        
        if (savedSource === 'browser') {
          setLocationPermission('granted');
        }
        
        console.log('✅ Using cached location:', savedSource);
        return;
      }
    }
    
    // Try browser geolocation first (most accurate)
    try {
      await requestBrowserLocation();
      console.log('✅ Using browser geolocation');
    } catch (error) {
      // Browser location failed or denied - use IP fallback
      console.log('⚠️ Browser location unavailable, using IP fallback');
      await getIPBasedLocation();
    }
  };

  // Fetch filter options
  const fetchFilterOptions = async () => {
    setFiltersLoading(true);
    try {
      const res = await fetch('/api/filters');
      const data = await res.json();

      if (data.success) {
        setFilterOptions(data.filters);
      }
    } catch (error) {
      console.error('Failed to fetch filter options:', error);
    } finally {
      setFiltersLoading(false);
    }
  };

  // Fetch stats from API
  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const res = await fetch('/api/stats');
      const data = await res.json();
      
      if (data.success) {
        setStats({
          totalBooks: data.stats.totalBooks,
          activeUsers: data.stats.activeUsers,
          totalExchanges: data.stats.totalExchanges,
          totalCategories: data.stats.totalCategories
        });
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setStatsLoading(false);
    }
  };

  // Fetch books from API
  const fetchBooks = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.category) params.append('category', filters.category);
      if (filters.listingType) params.append('listingType', filters.listingType);
      if (filters.condition) params.append('condition', filters.condition);
      if (filters.searchQuery) params.append('search', filters.searchQuery);
      
      // Add location parameters if available
      if (userLocation && userLocation.latitude && userLocation.longitude) {
        params.append('latitude', userLocation.latitude.toString());
        params.append('longitude', userLocation.longitude.toString());
        params.append('sortByDistance', 'true');
      }

      const res = await fetch(`/api/books?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setBooks(data.books);
        setSortedByLocation(data.sortedByLocation || false);
      }
    } catch (error) {
      console.error('Failed to fetch books:', error);
    } finally {
      setLoading(false);
    }
  };

  // Manual retry for browser location
  const retryBrowserLocation = async () => {
    try {
      await requestBrowserLocation();
    } catch (error) {
      console.log('Browser location still denied, using IP fallback');
      await getIPBasedLocation();
    }
  };

  // Initial load
  useEffect(() => {
    initializeLocation();
    fetchFilterOptions();
    fetchStats();
  }, []);

  // Fetch books when filters or location changes
  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchBooks();
    }, 300);

    return () => clearTimeout(debounce);
  }, [filters, userLocation]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      listingType: '',
      condition: '',
      searchQuery: ''
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
            Browse Books
          </h1>
          <p className="text-gray-600 text-lg">Discover amazing books from readers near you</p>
          
          {/* Location Status Banners */}
          {locationLoading && (
            <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-sm text-blue-800">
                Detecting your location...
              </span>
            </div>
          )}
          
          {!locationLoading && locationPermission === 'denied' && !userLocation && (
            <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-yellow-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <div className="flex-1">
                    <span className="text-sm text-yellow-800 font-medium">
                      Location access denied. Enable location to see nearby books first.
                    </span>
                    <p className="text-xs text-yellow-700 mt-1">
                      Showing random books. Books will be sorted by distance if you enable location.
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={retryBrowserLocation}>
                  Enable Location
                </Button>
              </div>
            </div>
          )}
          
          {!locationLoading && locationSource === 'browser' && userLocation && (
            <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
              <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="flex-1">
                <span className="text-sm text-green-800 font-medium">
                  📍 Using your precise location (GPS)
                </span>
                <p className="text-xs text-green-700 mt-1">
                  Showing books nearest to you (accuracy: ~{Math.round(userLocation.accuracy)}m)
                </p>
              </div>
            </div>
          )}
          
          {!locationLoading && locationSource === 'ip' && userLocation && (
            <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <div className="flex-1">
                    <span className="text-sm text-blue-800 font-medium">
                      📍 Showing books near {userLocation.city}, {userLocation.country} (IP-based)
                    </span>
                    <p className="text-xs text-blue-700 mt-1">
                      Enable precise location for more accurate results
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={retryBrowserLocation}>
                  Use Precise Location
                </Button>
              </div>
            </div>
          )}
          
          {!locationLoading && !userLocation && !locationLoading && (
            <div className="mt-4 bg-gray-50 border border-gray-200 rounded-lg p-4 flex items-center gap-3">
              <svg className="w-5 h-5 text-gray-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="flex-1">
                <span className="text-sm text-gray-800">
                  Showing random books. Enable location to see nearby books.
                </span>
              </div>
              <Button variant="primary" size="sm" onClick={initializeLocation}>
                Enable Location
              </Button>
            </div>
          )}
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 shadow-md">
            {statsLoading ? (
              <div className="h-8 w-16 bg-gray-200 animate-pulse rounded mb-2"></div>
            ) : (
              <div className="text-3xl font-bold text-blue-600">{stats.totalBooks}</div>
            )}
            <div className="text-sm text-gray-600">Books Available</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-md">
            {statsLoading ? (
              <div className="h-8 w-16 bg-gray-200 animate-pulse rounded mb-2"></div>
            ) : (
              <div className="text-3xl font-bold text-green-600">{stats.activeUsers}</div>
            )}
            <div className="text-sm text-gray-600">Active Users</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-md">
            {statsLoading ? (
              <div className="h-8 w-16 bg-gray-200 animate-pulse rounded mb-2"></div>
            ) : (
              <div className="text-3xl font-bold text-purple-600">{stats.totalExchanges}</div>
            )}
            <div className="text-sm text-gray-600">Exchanges Made</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-md">
            {statsLoading ? (
              <div className="h-8 w-16 bg-gray-200 animate-pulse rounded mb-2"></div>
            ) : (
              <div className="text-3xl font-bold text-orange-600">{stats.totalCategories}</div>
            )}
            <div className="text-sm text-gray-600">Categories</div>
          </div>
        </div>

        {/* Filters - Keep your existing filters code */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Filters</h2>
            {(filters.category || filters.listingType || filters.condition || filters.searchQuery) && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Clear All
              </Button>
            )}
          </div>

          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <svg className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search by title or author..."
                value={filters.searchQuery}
                onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
                className="w-full pl-12 pr-4 py-4 border-2 border-gray-300 text-gray-500 rounded-xl focus:border-blue-500 focus:outline-none transition-colors text-lg"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {/* Category Dropdown */}
            <div>
              <label className="block mb-2 font-semibold text-gray-700">Category</label>
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                disabled={filtersLoading}
                className="w-full p-3 border-2 border-gray-300 text-gray-500 rounded-lg focus:border-blue-500 focus:outline-none transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="">All Categories</option>
                {filtersLoading ? (
                  <option disabled>Loading...</option>
                ) : (
                  filterOptions.categories.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label} ({cat.count})
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Listing Type Dropdown */}
            <div>
              <label className="block mb-2 font-semibold text-gray-700">Listing Type</label>
              <select
                value={filters.listingType}
                onChange={(e) => handleFilterChange('listingType', e.target.value)}
                disabled={filtersLoading}
                className="w-full p-3 border-2 border-gray-300 text-gray-500 rounded-lg focus:border-blue-500 focus:outline-none transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="">All Types</option>
                {filtersLoading ? (
                  <option disabled>Loading...</option>
                ) : (
                  filterOptions.listingTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label} ({type.count})
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Condition Dropdown */}
            <div>
              <label className="block mb-2 font-semibold text-gray-700">Condition</label>
              <select
                value={filters.condition}
                onChange={(e) => handleFilterChange('condition', e.target.value)}
                disabled={filtersLoading}
                className="w-full p-3 border-2 border-gray-300 text-gray-500 rounded-lg focus:border-blue-500 focus:outline-none transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="">All Conditions</option>
                {filtersLoading ? (
                  <option disabled>Loading...</option>
                ) : (
                  filterOptions.conditions.map((cond) => (
                    <option key={cond.value} value={cond.value}>
                      {cond.label} ({cond.count})
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* Active Filters Display */}
          {(filters.category || filters.listingType || filters.condition) && (
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="text-sm font-medium text-gray-600">Active filters:</span>
              {filters.category && (
                <Badge variant="primary">
                  {filters.category}
                  <button onClick={() => handleFilterChange('category', '')} className="ml-2 hover:text-white">×</button>
                </Badge>
              )}
              {filters.listingType && (
                <Badge variant="success">
                  {filters.listingType}
                  <button onClick={() => handleFilterChange('listingType', '')} className="ml-2 hover:text-white">×</button>
                </Badge>
              )}
              {filters.condition && (
                <Badge variant="warning">
                  {filters.condition}
                  <button onClick={() => handleFilterChange('condition', '')} className="ml-2 hover:text-white">×</button>
                </Badge>
              )}
            </div>
          )}

          {/* Filter Summary */}
          {!filtersLoading && (
            <div className="mt-4 pt-4 border-t border-gray-300 text-gray-500">
              <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                <span>Available: {filterOptions.categories.length} categories</span>
                <span>•</span>
                <span>{filterOptions.listingTypes.length} listing types</span>
                <span>•</span>
                <span>{filterOptions.conditions.length} conditions</span>
              </div>
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600 font-medium">Loading books...</p>
            </div>
          </div>
        ) : books.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-md">
            <div className="text-6xl mb-4">📚</div>
            <p className="text-2xl font-bold text-gray-700 mb-2">No books found</p>
            <p className="text-gray-500 mb-6">
              {filters.category || filters.listingType || filters.condition || filters.searchQuery
                ? 'Try adjusting your filters'
                : 'Be the first to list a book!'}
            </p>
            <div className="flex gap-3 justify-center">
              {(filters.category || filters.listingType || filters.condition || filters.searchQuery) && (
                <Button variant="outline" onClick={clearFilters}>
                  Clear Filters
                </Button>
              )}
              <Button variant="primary" onClick={() => window.location.href = '/list-book'}>
                List Your Book
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <div className="text-gray-600">
                Showing <span className="font-semibold text-gray-900">{books.length}</span> book{books.length !== 1 ? 's' : ''}
                {sortedByLocation && <span className="text-blue-600 ml-1">(sorted by distance)</span>}
              </div>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {books.map((book) => (
                <BookCard key={book._id} book={book} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
