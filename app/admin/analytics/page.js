'use client';

import { useState } from 'react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import PieChart from '@/components/ui/PieChart';
import InteractivePieChart from '@/components/ui/InteractivePieChart';
import PieChart3D from '@/components/ui/PieChart3D';

const ANALYTICS_DATA = {
  overview: {
    totalUsers: 1247,
    userGrowth: 12.5,
    totalBooks: 3456,
    bookGrowth: 15.2,
    totalExchanges: 567,
    exchangeGrowth: 20.1,
    activeUsers: 892,
    activeGrowth: 8.3
  },
  userGrowth: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
    data: [450, 520, 600, 720, 850, 920, 980, 1050, 1120, 1180, 1247]
  },
  bookListings: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
    data: [1200, 1450, 1800, 2100, 2400, 2650, 2850, 3000, 3150, 3300, 3456]
  },
  exchanges: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
    data: [120, 180, 240, 300, 350, 390, 430, 470, 510, 540, 567]
  },
  categoryDistribution: [
    { category: 'Fiction', count: 1234, percentage: 35.7, color: '#3B82F6' },
    { category: 'Non-Fiction', count: 897, percentage: 26.0, color: '#8B5CF6' },
    { category: 'Technology', count: 623, percentage: 18.0, color: '#10B981' },
    { category: 'Science', count: 412, percentage: 11.9, color: '#F59E0B' },
    { category: 'Self-Help', count: 290, percentage: 8.4, color: '#EF4444' }
  ],
  topCities: [
    { city: 'Mumbai', users: 345, books: 892 },
    { city: 'Delhi', users: 298, books: 756 },
    { city: 'Bangalore', users: 267, books: 678 },
    { city: 'Chennai', users: 189, books: 445 },
    { city: 'Pune', users: 148, books: 385 }
  ],
  recentMetrics: {
    today: { newUsers: 15, newBooks: 32, exchanges: 8, forumPosts: 23 },
    thisWeek: { newUsers: 89, newBooks: 156, exchanges: 45, forumPosts: 134 },
    thisMonth: { newUsers: 342, newBooks: 678, exchanges: 189, forumPosts: 567 }
  },
  
  // PIE CHART DATA
  listingTypeBreakdown: [
    { label: 'Exchange', value: 1234, color: '#3B82F6' },
    { label: 'Sell', value: 1567, color: '#10B981' },
    { label: 'Donate', value: 655, color: '#8B5CF6' }
  ],
  exchangeStatusBreakdown: [
    { label: 'Completed', value: 567, color: '#10B981' },
    { label: 'Pending', value: 123, color: '#F59E0B' },
    { label: 'Cancelled', value: 45, color: '#EF4444' }
  ],
  userVerificationStatus: [
    { label: 'Verified', value: 892, color: '#10B981' },
    { label: 'Unverified', value: 355, color: '#F59E0B' }
  ],
  platformUsageByDevice: [
    { label: 'Desktop', value: 645, color: '#3B82F6' },
    { label: 'Mobile', value: 489, color: '#8B5CF6' },
    { label: 'Tablet', value: 113, color: '#10B981' }
  ]
};

export default function Analytics() {
  const [data] = useState(ANALYTICS_DATA);
  const [timeRange, setTimeRange] = useState('month');

  const renderBarChart = (chartData, color = 'blue') => {
    const maxValue = Math.max(...chartData.data);
    
    return (
      <div className="space-y-3">
        {chartData.labels.map((label, index) => (
          <div key={label}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">{label}</span>
              <span className="text-sm font-bold text-gray-900">{chartData.data[index].toLocaleString()}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className={`bg-gradient-to-r from-${color}-500 to-${color}-600 h-3 rounded-full transition-all duration-500`}
                style={{ width: `${(chartData.data[index] / maxValue) * 100}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Analytics Dashboard</h1>
        <p className="text-gray-600">Detailed insights and metrics about your platform</p>
      </div>

      {/* Time Range Selector */}
      <div className="mb-6 flex gap-2">
        {['today', 'week', 'month', 'year'].map((range) => (
          <button
            key={range}
            onClick={() => setTimeRange(range)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              timeRange === range
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            {range === 'today' ? 'Today' : range === 'week' ? 'This Week' : range === 'month' ? 'This Month' : 'This Year'}
          </button>
        ))}
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-2xl">
              👥
            </div>
            <Badge variant={data.overview.userGrowth > 0 ? 'success' : 'danger'} size="sm">
              {data.overview.userGrowth > 0 ? '↑' : '↓'} {Math.abs(data.overview.userGrowth)}%
            </Badge>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Total Users</h3>
          <p className="text-3xl font-bold text-gray-900">{data.overview.totalUsers.toLocaleString()}</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center text-2xl">
              📚
            </div>
            <Badge variant={data.overview.bookGrowth > 0 ? 'success' : 'danger'} size="sm">
              {data.overview.bookGrowth > 0 ? '↑' : '↓'} {Math.abs(data.overview.bookGrowth)}%
            </Badge>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Total Books</h3>
          <p className="text-3xl font-bold text-gray-900">{data.overview.totalBooks.toLocaleString()}</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center text-2xl">
              🔄
            </div>
            <Badge variant={data.overview.exchangeGrowth > 0 ? 'success' : 'danger'} size="sm">
              {data.overview.exchangeGrowth > 0 ? '↑' : '↓'} {Math.abs(data.overview.exchangeGrowth)}%
            </Badge>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Total Exchanges</h3>
          <p className="text-3xl font-bold text-gray-900">{data.overview.totalExchanges.toLocaleString()}</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center text-2xl">
              ✅
            </div>
            <Badge variant={data.overview.activeGrowth > 0 ? 'success' : 'danger'} size="sm">
              {data.overview.activeGrowth > 0 ? '↑' : '↓'} {Math.abs(data.overview.activeGrowth)}%
            </Badge>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Active Users</h3>
          <p className="text-3xl font-bold text-gray-900">{data.overview.activeUsers.toLocaleString()}</p>
        </Card>
      </div>

      {/* Recent Metrics */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">📊 Today</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">New Users</span>
              <span className="font-bold text-blue-600">{data.recentMetrics.today.newUsers}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">New Books</span>
              <span className="font-bold text-purple-600">{data.recentMetrics.today.newBooks}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Exchanges</span>
              <span className="font-bold text-green-600">{data.recentMetrics.today.exchanges}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Forum Posts</span>
              <span className="font-bold text-orange-600">{data.recentMetrics.today.forumPosts}</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">📅 This Week</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">New Users</span>
              <span className="font-bold text-blue-600">{data.recentMetrics.thisWeek.newUsers}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">New Books</span>
              <span className="font-bold text-purple-600">{data.recentMetrics.thisWeek.newBooks}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Exchanges</span>
              <span className="font-bold text-green-600">{data.recentMetrics.thisWeek.exchanges}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Forum Posts</span>
              <span className="font-bold text-orange-600">{data.recentMetrics.thisWeek.forumPosts}</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">📆 This Month</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">New Users</span>
              <span className="font-bold text-blue-600">{data.recentMetrics.thisMonth.newUsers}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">New Books</span>
              <span className="font-bold text-purple-600">{data.recentMetrics.thisMonth.newBooks}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Exchanges</span>
              <span className="font-bold text-green-600">{data.recentMetrics.thisMonth.exchanges}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Forum Posts</span>
              <span className="font-bold text-orange-600">{data.recentMetrics.thisMonth.forumPosts}</span>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <Card className="p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-6">👥 User Growth Trend</h3>
          {renderBarChart(data.userGrowth, 'blue')}
        </Card>

        <Card className="p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-6">📚 Book Listings Trend</h3>
          {renderBarChart(data.bookListings, 'purple')}
        </Card>
      </div>

      <Card className="p-6 mb-8">
        <h3 className="text-xl font-bold text-gray-800 mb-6">🔄 Exchange Activity Trend</h3>
        {renderBarChart(data.exchanges, 'green')}
      </Card>

      {/* PIE CHARTS - Different Types Demonstrated */}
      <h2 className="text-2xl font-bold text-gray-800 mb-6">📊 Distribution Analysis</h2>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Basic Pie Chart */}
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">📊 Listing Types</h3>
          <PieChart 
            data={data.listingTypeBreakdown}
            size={180}
            showLegend={true}
          />
          <p className="text-xs text-gray-500 text-center mt-2">Basic Pie Chart</p>
        </Card>

        {/* Interactive Pie Chart */}
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">🔄 Exchange Status</h3>
          <InteractivePieChart 
            data={data.exchangeStatusBreakdown}
            size={180}
            showLegend={true}
          />
          <p className="text-xs text-gray-500 text-center mt-2">Interactive - Hover me!</p>
        </Card>

        {/* 3D Pie Chart */}
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">✅ Verification</h3>
          <PieChart3D 
            data={data.userVerificationStatus}
            size={180}
            showLegend={true}
          />
          <p className="text-xs text-gray-500 text-center mt-2">3D Effect Chart</p>
        </Card>

        {/* Another Interactive Chart */}
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">📱 Device Usage</h3>
          <InteractivePieChart 
            data={data.platformUsageByDevice}
            size={180}
            showLegend={true}
          />
          <p className="text-xs text-gray-500 text-center mt-2">Interactive Chart</p>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Large 3D Category Chart */}
        <Card className="p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-6">📚 Category Distribution</h3>
          <PieChart3D 
            data={data.categoryDistribution.map(cat => ({
              label: cat.category,
              value: cat.count,
              color: cat.color
            }))}
            size={280}
            showLegend={true}
          />
          <p className="text-xs text-gray-500 text-center mt-4">3D Perspective View</p>
        </Card>

        {/* Top Cities */}
        <Card className="p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-6">🌆 Top Cities</h3>
          <div className="space-y-3">
            {data.topCities.map((city, index) => (
              <div key={city.city} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                  index === 0 ? 'bg-yellow-500' : 
                  index === 1 ? 'bg-gray-400' : 
                  index === 2 ? 'bg-orange-500' : 'bg-gray-300'
                }`}>
                  {index + 1}
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">{city.city}</h4>
                  <p className="text-sm text-gray-600">
                    {city.users} users • {city.books} books
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
