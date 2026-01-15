'use client';

import { useState } from 'react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

const EXCHANGES_DATA = [
  {
    id: '1',
    book: {
      title: 'The Alchemist',
      author: 'Paulo Coelho',
      image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=100&h=150&fit=crop'
    },
    from: { name: 'Rajesh Kumar', email: 'rajesh@example.com' },
    to: { name: 'Mohammad Abuzar', email: 'abuzar@example.com' },
    type: 'Exchange',
    status: 'completed',
    date: '2025-11-01T14:30:00',
    rating: 5,
    feedback: 'Great exchange! Book was in excellent condition.'
  },
  {
    id: '2',
    book: {
      title: 'Atomic Habits',
      author: 'James Clear',
      image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=100&h=150&fit=crop'
    },
    from: { name: 'Priya Sharma', email: 'priya@example.com' },
    to: { name: 'Amit Patel', email: 'amit@example.com' },
    type: 'Sale',
    status: 'completed',
    date: '2025-11-01T10:15:00',
    amount: 299,
    rating: 5
  },
  {
    id: '3',
    book: {
      title: 'Clean Code',
      author: 'Robert C. Martin',
      image: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=100&h=150&fit=crop'
    },
    from: { name: 'Amit Patel', email: 'amit@example.com' },
    to: { name: 'Sneha Reddy', email: 'sneha@example.com' },
    type: 'Exchange',
    status: 'pending',
    date: '2025-11-01T16:00:00'
  },
  {
    id: '4',
    book: {
      title: 'Sapiens',
      author: 'Yuval Noah Harari',
      image: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=100&h=150&fit=crop'
    },
    from: { name: 'Sneha Reddy', email: 'sneha@example.com' },
    to: { name: 'Vikram Singh', email: 'vikram@example.com' },
    type: 'Donation',
    status: 'completed',
    date: '2025-10-31T09:00:00',
    rating: 5
  }
];

export default function ExchangesManagement() {
  const [exchanges, setExchanges] = useState(EXCHANGES_DATA);
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const filteredExchanges = exchanges.filter(exchange => {
    const matchesStatus = statusFilter === 'all' || exchange.status === statusFilter;
    const matchesType = typeFilter === 'all' || exchange.type === typeFilter;
    return matchesStatus && matchesType;
  });

  const stats = {
    total: exchanges.length,
    completed: exchanges.filter(e => e.status === 'completed').length,
    pending: exchanges.filter(e => e.status === 'pending').length,
    cancelled: exchanges.filter(e => e.status === 'cancelled').length
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Exchanges Management</h1>
        <p className="text-gray-600">Monitor all book exchanges and transactions</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Total Exchanges</p>
          <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Completed</p>
          <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Pending</p>
          <p className="text-3xl font-bold text-orange-600">{stats.pending}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Cancelled</p>
          <p className="text-3xl font-bold text-red-600">{stats.cancelled}</p>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-6 mb-6">
        <div className="grid md:grid-cols-2 gap-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Types</option>
            <option value="Exchange">Exchange</option>
            <option value="Sale">Sale</option>
            <option value="Donation">Donation</option>
          </select>
        </div>
      </Card>

      {/* Exchanges List */}
      <div className="space-y-4">
        {filteredExchanges.map((exchange) => (
          <Card key={exchange.id} className="p-6">
            <div className="flex items-start gap-6">
              <img 
                src={exchange.book.image}
                alt={exchange.book.title}
                className="w-24 h-32 object-cover rounded-lg"
              />
              
              <div className="flex-1">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{exchange.book.title}</h3>
                    <p className="text-gray-600 mb-2">by {exchange.book.author}</p>
                    <div className="flex gap-2">
                      <Badge variant="primary" size="sm">{exchange.type}</Badge>
                      <Badge variant={exchange.status === 'completed' ? 'success' : 'warning'} size="sm">
                        {exchange.status}
                      </Badge>
                    </div>
                  </div>
                  {exchange.rating && (
                    <div className="text-right">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <svg 
                            key={i}
                            className={`w-5 h-5 ${i < exchange.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                            viewBox="0 0 20 20"
                          >
                            <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/>
                          </svg>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-700 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{exchange.from.name}</span>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                    <span className="font-semibold">{exchange.to.name}</span>
                  </div>
                </div>

                {exchange.amount && (
                  <p className="text-green-600 font-bold mb-2">Amount: ₹{exchange.amount}</p>
                )}

                {exchange.feedback && (
                  <div className="p-3 bg-green-50 rounded-lg mb-3">
                    <p className="text-sm text-gray-700">{exchange.feedback}</p>
                  </div>
                )}

                <p className="text-sm text-gray-500">
                  {new Date(exchange.date).toLocaleString()}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
