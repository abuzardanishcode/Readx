'use client';

import { useState } from 'react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Link from 'next/link';
import PieChart from '@/components/ui/PieChart'; // Basic pie chart
import InteractivePieChart from '@/components/ui/InteractivePieChart'; // Hover effects
import PieChart3D from '@/components/ui/PieChart3D'; // 3D effect

// Hardcoded data
const DASHBOARD_DATA = {
  stats: {
    totalUsers: 1247,
    usersGrowth: '+12.5%',
    activeUsers: 892,
    activeGrowth: '+8.3%',
    totalBooks: 3456,
    booksGrowth: '+15.2%',
    pendingReviews: 23,
    reviewsChange: '-5.4%',
    reportedContent: 8,
    reportsChange: '-10.2%',
    exchangesCompleted: 567,
    exchangesGrowth: '+20.1%'
  },
  
  // PIE CHART DATA
  listingTypeDistribution: [
    { label: 'Exchange', value: 1234, color: '#3B82F6' },
    { label: 'Sell', value: 1567, color: '#10B981' },
    { label: 'Donate', value: 655, color: '#8B5CF6' }
  ],
  bookConditionDistribution: [
    { label: 'New', value: 567, color: '#10B981' },
    { label: 'Like New', value: 1234, color: '#3B82F6' },
    { label: 'Good', value: 1345, color: '#F59E0B' },
    { label: 'Fair', value: 310, color: '#EF4444' }
  ],
  userActivityStatus: [
    { label: 'Active (Last 7 days)', value: 892, color: '#10B981' },
    { label: 'Inactive (7-30 days)', value: 245, color: '#F59E0B' },
    { label: 'Dormant (30+ days)', value: 110, color: '#EF4444' }
  ],
  
  recentActivity: [
    { id: 1, type: 'user', text: 'New user registered: Arjun Mehta', time: '2 min ago', icon: '👤' },
    { id: 2, type: 'listing', text: 'New book listed: "Advanced Python"', time: '15 min ago', icon: '📚' },
    { id: 3, type: 'report', text: 'Content reported by Amit Patel', time: '1 hour ago', icon: '⚠️' },
    { id: 4, type: 'exchange', text: 'Exchange completed: The Alchemist', time: '2 hours ago', icon: '🔄' },
    { id: 5, type: 'user', text: 'User suspended: Spammer123', time: '3 hours ago', icon: '🚫' }
  ],
  chartData: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    users: [850, 920, 980, 1050, 1150, 1247],
    books: [2100, 2400, 2700, 3000, 3200, 3456],
    exchanges: [320, 380, 420, 480, 520, 567]
  },
  topBooks: [
    { id: 1, title: 'The Alchemist', exchanges: 45, views: 1234 },
    { id: 2, title: 'Atomic Habits', exchanges: 38, views: 1089 },
    { id: 3, title: 'Sapiens', exchanges: 32, views: 967 },
    { id: 4, title: 'Clean Code', exchanges: 28, views: 856 },
    { id: 5, title: '1984', exchanges: 25, views: 743 }
  ],
  topUsers: [
    { id: 1, name: 'Rajesh Kumar', exchanges: 15, rating: 4.9 },
    { id: 2, name: 'Priya Sharma', exchanges: 12, rating: 4.8 },
    { id: 3, name: 'Amit Patel', exchanges: 11, rating: 4.7 },
    { id: 4, name: 'Sneha Reddy', exchanges: 10, rating: 4.9 },
    { id: 5, name: 'Vikram Singh', exchanges: 9, rating: 4.6 }
  ]
};

export default function AdminDashboard() {
  const [data] = useState(DASHBOARD_DATA);
  const [timeRange, setTimeRange] = useState('month');

  const statCards = [
    {
      title: 'Total Users',
      value: data.stats.totalUsers.toLocaleString(),
      change: data.stats.usersGrowth,
      icon: '👥',
      color: 'from-blue-500 to-blue-600',
      link: '/admin/users'
    },
    {
      title: 'Active Users',
      value: data.stats.activeUsers.toLocaleString(),
      change: data.stats.activeGrowth,
      icon: '✅',
      color: 'from-green-500 to-green-600',
      link: '/admin/users'
    },
    {
      title: 'Total Books',
      value: data.stats.totalBooks.toLocaleString(),
      change: data.stats.booksGrowth,
      icon: '📚',
      color: 'from-purple-500 to-purple-600',
      link: '/admin/listings'
    },
    {
      title: 'Pending Reviews',
      value: data.stats.pendingReviews,
      change: data.stats.reviewsChange,
      icon: '⏳',
      color: 'from-orange-500 to-orange-600',
      link: '/admin/listings'
    },
    {
      title: 'Reported Content',
      value: data.stats.reportedContent,
      change: data.stats.reportsChange,
      icon: '⚠️',
      color: 'from-red-500 to-red-600',
      link: '/admin/reports'
    },
    {
      title: 'Exchanges Done',
      value: data.stats.exchangesCompleted.toLocaleString(),
      change: data.stats.exchangesGrowth,
      icon: '🔄',
      color: 'from-pink-500 to-pink-600',
      link: '/admin/exchanges'
    }
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Dashboard Overview</h1>
        <p className="text-gray-600">{`Welcome back! Here's what's happening with your platform.`}</p>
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
            {range.charAt(0).toUpperCase() + range.slice(1)}
          </button>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {statCards.map((stat, index) => (
          <Link key={index} href={stat.link}>
            <Card className="p-6 hover:shadow-xl transition-all cursor-pointer group">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform`}>
                  {stat.icon}
                </div>
                <Badge variant={stat.change.startsWith('+') ? 'success' : 'danger'} size="sm">
                  {stat.change}
                </Badge>
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-1">{stat.title}</h3>
              <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Charts Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Growth Chart */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-800">Platform Growth</h3>
              <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                <option>Users</option>
                <option>Books</option>
                <option>Exchanges</option>
              </select>
            </div>
            
            <div className="space-y-4">
              {data.chartData.labels.map((label, index) => (
                <div key={label}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">{label}</span>
                    <span className="text-sm font-bold text-gray-900">{data.chartData.users[index]}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all"
                      style={{ width: `${(data.chartData.users[index] / Math.max(...data.chartData.users)) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Top Books */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-800">Top Performing Books</h3>
              <Link href="/admin/listings" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                View All →
              </Link>
            </div>
            
            <div className="space-y-3">
              {data.topBooks.map((book, index) => (
                <div key={book.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center text-white font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 truncate">{book.title}</h4>
                    <p className="text-sm text-gray-500">
                      {book.exchanges} exchanges • {book.views} views
                    </p>
                  </div>
                  <Badge variant="primary" size="sm">Trending</Badge>
                </div>
              ))}
            </div>
          </Card>

          {/* PIE CHARTS ROW - Using Different Types */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Basic Pie Chart - Listing Types */}
            <Card className="p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6">📊 Listing Types</h3>
              <PieChart 
                data={data.listingTypeDistribution}
                size={220}
                showLegend={true}
              />
            </Card>

            {/* Interactive Pie Chart - Book Conditions */}
            <Card className="p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6">📖 Book Conditions</h3>
              <InteractivePieChart 
                data={data.bookConditionDistribution}
                size={220}
                showLegend={true}
              />
              <p className="text-xs text-gray-500 text-center mt-2">Hover over chart or legend</p>
            </Card>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Recent Activity */}
          <Card className="p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Recent Activity</h3>
            <div className="space-y-3">
              {data.recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <span className="text-2xl">{activity.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 font-medium">{activity.text}</p>
                    <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-4 text-blue-600 hover:text-blue-700 text-sm font-medium">
              View All Activity →
            </button>
          </Card>

          {/* Top Users */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800">Top Users</h3>
              <Link href="/admin/users" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                View All →
              </Link>
            </div>
            
            <div className="space-y-3">
              {data.topUsers.map((user, index) => (
                <div key={user.id} className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                    index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-orange-500' : 'bg-gray-300'
                  }`}>
                    {index + 1}
                  </div>
                  <img 
                    src={`https://ui-avatars.com/api/?name=${user.name}&background=random`}
                    alt={user.name}
                    className="w-10 h-10 rounded-full"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 text-sm truncate">{user.name}</h4>
                    <p className="text-xs text-gray-500">
                      {user.exchanges} exchanges • ⭐ {user.rating}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* 3D Pie Chart - User Activity */}
          <Card className="p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-6">👥 User Activity</h3>
            <PieChart3D 
              data={data.userActivityStatus}
              size={180}
              showLegend={true}
            />
            <p className="text-xs text-gray-500 text-center mt-2">3D Effect Chart</p>
          </Card>

          {/* Quick Actions */}
          <Card className="p-6 bg-gradient-to-br from-blue-50 to-purple-50">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <Link href="/admin/users">
                <button className="w-full p-3 bg-white rounded-lg hover:shadow-md transition-all text-left font-medium text-gray-700">
                  👥 Manage Users
                </button>
              </Link>
              <Link href="/admin/listings">
                <button className="w-full p-3 bg-white rounded-lg hover:shadow-md transition-all text-left font-medium text-gray-700">
                  ✅ Review Listings
                </button>
              </Link>
              <Link href="/admin/reports">
                <button className="w-full p-3 bg-white rounded-lg hover:shadow-md transition-all text-left font-medium text-gray-700">
                  ⚠️ Handle Reports
                </button>
              </Link>
              <Link href="/admin/analytics">
                <button className="w-full p-3 bg-white rounded-lg hover:shadow-md transition-all text-left font-medium text-gray-700">
                  📊 View Analytics
                </button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
