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
      
      console.log('Stats API Response:', data);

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

      const res = await fetch(`/api/books?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setBooks(data.books);
      }
    } catch (error) {
      console.error('Failed to fetch books:', error);
    } finally {
      setLoading(false);
    }
  };

  // Initial load - fetch filter options, stats, and books
  useEffect(() => {
    fetchFilterOptions();
    fetchStats();
    fetchBooks();
  }, []);

  // Refetch books when filters change
  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchBooks();
    }, 300); // Debounce search

    return () => clearTimeout(debounce);
  }, [filters]);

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

        {/* Filters */}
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
              </div>
              
              {/* Sort Dropdown - Optional */}
              <select 
                className="px-4 py-2 border-2 border-gray-300 text-gray-500 rounded-lg focus:border-blue-500 focus:outline-none"
                defaultValue="-createdAt"
              >
                <option value="-createdAt">Newest First</option>
                <option value="createdAt">Oldest First</option>
                <option value="title">Title (A-Z)</option>
                <option value="-title">Title (Z-A)</option>
                <option value="-views">Most Viewed</option>
              </select>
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
