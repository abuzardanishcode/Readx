'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

export default function ListingsManagement() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [listings, setListings] = useState([]);
  const [summary, setSummary] = useState({
    totalListings: 0,
    pendingListings: 0,
    approvedListings: 0,
    rejectedListings: 0
  });
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedListing, setSelectedListing] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      if (session.user.role !== 'admin') {
        toast.error('Access denied - Admin only');
        router.push('/');
      } else {
        fetchListings();
      }
    }
  }, [status, session, searchQuery, statusFilter]);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (statusFilter !== 'all') params.append('status', statusFilter);

      const res = await fetch(`/api/admin/listings?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setListings(data.books);
        setSummary(data.summary);
      } else {
        toast.error(data.error || 'Failed to fetch listings');
      }
    } catch (err) {
      console.error('Fetch listings error:', err);
      toast.error('Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (listingId) => {
    const listing = listings.find(l => l._id === listingId) || selectedListing;
    const wasRejected = listing?.status === 'Rejected';

    try {
      setActionLoading(listingId);
      const res = await fetch(`/api/admin/listings/${listingId}/approve`, {
        method: 'POST'
      });
      const data = await res.json();

      if (data.success) {
        toast.success(
          wasRejected 
            ? '✅ Listing re-approved! User notified and listing is now public.' 
            : '✅ Listing approved successfully!'
        );
        fetchListings();
        if (showModal) setShowModal(false);
      } else {
        toast.error(data.error || 'Failed to approve listing');
      }
    } catch (err) {
      console.error('Approve error:', err);
      toast.error('Failed to approve listing');
    } finally {
      setActionLoading(null);
    }
  };

  const openRejectModal = (listing) => {
    setSelectedListing(listing);
    setRejectionReason(listing.rejectionReason || '');
    setShowRejectModal(true);
    setShowModal(false);
  };

  const handleReject = async () => {
    if (!rejectionReason || !rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    try {
      setActionLoading(selectedListing._id);
      const res = await fetch(`/api/admin/listings/${selectedListing._id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: rejectionReason })
      });
      const data = await res.json();

      if (data.success) {
        toast.success('Listing rejected successfully');
        setShowRejectModal(false);
        setRejectionReason('');
        fetchListings();
      } else {
        toast.error(data.error || 'Failed to reject listing');
      }
    } catch (err) {
      console.error('Reject error:', err);
      toast.error('Failed to reject listing');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (listingId) => {
    if (!confirm('Are you sure you want to delete this listing permanently? This action cannot be undone.')) {
      return;
    }

    try {
      setActionLoading(listingId);
      const res = await fetch(`/api/admin/listings/${listingId}`, {
        method: 'DELETE'
      });
      const data = await res.json();

      if (data.success) {
        toast.success('Listing deleted successfully!');
        fetchListings();
        if (showModal) setShowModal(false);
      } else {
        toast.error(data.error || 'Failed to delete listing');
      }
    } catch (err) {
      console.error('Delete error:', err);
      toast.error('Failed to delete listing');
    } finally {
      setActionLoading(null);
    }
  };

  const handleView = async (listing) => {
    try {
      const res = await fetch(`/api/admin/listings/${listing._id}`);
      const data = await res.json();
      
      if (data.success) {
        setSelectedListing(data.book);
        setShowModal(true);
      }
    } catch (err) {
      toast.error('Failed to load listing details');
    }
  };

  const rejectionTemplates = [
    "Inappropriate content or offensive material detected.",
    "Book details are incomplete or unclear. Please provide more information.",
    "Image quality is too low. Please upload a clearer photo.",
    "Price seems unrealistic or misleading.",
    "Suspected duplicate listing. Please check your existing listings.",
    "Book condition doesn't match the description.",
    "Violates community guidelines or terms of service."
  ];

  if (status === 'loading' || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-700 font-medium">Loading listings...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Book Listings Management</h1>
        <p className="text-gray-600">Review, approve, reject, and manage all book listings on the platform</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="p-4 cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setStatusFilter('all')}>
          <p className="text-sm text-gray-600 mb-1">Total Listings</p>
          <p className="text-3xl font-bold text-gray-900">{summary.totalListings}</p>
        </Card>
        <Card className="p-4 cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setStatusFilter('Pending')}>
          <p className="text-sm text-gray-600 mb-1">Pending Review</p>
          <p className="text-3xl font-bold text-orange-600">{summary.pendingListings}</p>
          {summary.pendingListings > 0 && (
            <span className="inline-block mt-2 text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded-full">
              ⚠️ Needs attention
            </span>
          )}
        </Card>
        <Card className="p-4 cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setStatusFilter('Available')}>
          <p className="text-sm text-gray-600 mb-1">Approved</p>
          <p className="text-3xl font-bold text-green-600">{summary.approvedListings}</p>
        </Card>
        <Card className="p-4 cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setStatusFilter('Rejected')}>
          <p className="text-sm text-gray-600 mb-1">Rejected</p>
          <p className="text-3xl font-bold text-red-600">{summary.rejectedListings}</p>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-6 mb-6">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="relative">
            <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search by title, author, or owner..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Status</option>
            <option value="Pending">⏳ Pending Review</option>
            <option value="Available">✅ Approved</option>
            <option value="Rejected">❌ Rejected</option>
            <option value="Sold">💰 Sold</option>
            <option value="Exchanged">🔄 Exchanged</option>
          </select>
        </div>
      </Card>

      {/* Listings Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {listings.map((listing) => (
          <Card key={listing._id} className="overflow-hidden hover:shadow-xl transition-shadow">
            <div className="relative">
              <img 
                src={listing.image}
                alt={listing.title}
                className="w-full h-48 object-cover"
              />
              <div className="absolute top-2 right-2">
                <Badge variant={
                  listing.status === 'Available' ? 'success' : 
                  listing.status === 'Rejected' ? 'danger' : 'warning'
                }>
                  {listing.status}
                </Badge>
              </div>
            </div>
            
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 mb-1 line-clamp-1">{listing.title}</h3>
                  <p className="text-sm text-gray-600">by {listing.author}</p>
                </div>
              </div>

              <div className="flex gap-2 mb-3 flex-wrap">
                <Badge variant="primary" size="sm">{listing.listingType}</Badge>
                <Badge variant="default" size="sm">{listing.condition}</Badge>
              </div>

              {listing.listingType === 'Sell' && listing.price && (
                <p className="text-green-600 font-bold mb-2">₹{listing.price}</p>
              )}

              <div className="text-sm text-gray-600 mb-3">
                <p className="flex items-center gap-1">
                  👤 <span className="font-medium text-gray-900">{listing.owner?.name}</span>
                </p>
                <p className="flex items-center gap-1">
                  📅 {new Date(listing.createdAt).toLocaleDateString('en-IN', { 
                    day: 'numeric', 
                    month: 'short', 
                    year: 'numeric' 
                  })}
                </p>
                <p className="flex items-center gap-1">👁️ {listing.views} views</p>
              </div>

              {listing.status === 'Rejected' && listing.rejectionReason && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-2 mb-3">
                  <p className="text-xs text-red-600 font-semibold mb-1">Rejection Reason:</p>
                  <p className="text-xs text-red-800 line-clamp-2">{listing.rejectionReason}</p>
                </div>
              )}

              <div className="flex gap-2 flex-wrap">
                {listing.status === 'Pending' && (
                  <>
                    <Button 
                      variant="success" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleApprove(listing._id)}
                      disabled={actionLoading === listing._id}
                    >
                      {actionLoading === listing._id ? '⏳' : '✅'} Approve
                    </Button>
                    <Button 
                      variant="danger" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => openRejectModal(listing)}
                      disabled={actionLoading === listing._id}
                    >
                      ❌ Reject
                    </Button>
                  </>
                )}
                
                {listing.status === 'Rejected' && (
                  <>
                    <Button 
                      variant="success" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleApprove(listing._id)}
                      disabled={actionLoading === listing._id}
                    >
                      {actionLoading === listing._id ? '⏳' : '✅'} Re-Approve
                    </Button>
                    <Button 
                      variant="warning" 
                      size="sm" 
                      onClick={() => openRejectModal(listing)}
                    >
                      ✏️ Edit
                    </Button>
                  </>
                )}

                {listing.status === 'Available' && (
                  <Button 
                    variant="warning" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => openRejectModal(listing)}
                  >
                    ❌ Reject
                  </Button>
                )}

                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleView(listing)}
                >
                  👁️
                </Button>
                
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => handleDelete(listing._id)}
                  disabled={actionLoading === listing._id}
                  className="text-red-600 hover:bg-red-50"
                >
                  🗑️
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {listings.length === 0 && (
        <Card className="p-12 text-center">
          <div className="text-6xl mb-4">
            {statusFilter === 'Pending' ? '⏳' : 
             statusFilter === 'Rejected' ? '❌' : 
             statusFilter === 'Available' ? '✅' : '📚'}
          </div>
          <p className="text-gray-500 text-lg font-medium">No {statusFilter !== 'all' ? statusFilter.toLowerCase() : ''} listings found</p>
        </Card>
      )}

      {/* Rejection Modal */}
      {showRejectModal && selectedListing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-2xl w-full p-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-red-600">
                  {selectedListing.status === 'Rejected' ? 'Update Rejection Reason' : 'Reject Listing'}
                </h2>
                <p className="text-gray-600 text-sm mt-1">
                  {selectedListing.title} by {selectedListing.author}
                </p>
              </div>
              <button 
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectionReason('');
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rejection Reason <span className="text-red-600">*</span>
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Provide a clear reason why this listing is being rejected..."
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:outline-none min-h-[120px]"
                  rows={5}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {rejectionReason.length} characters (minimum 10 required)
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Quick Templates:</p>
                <div className="grid grid-cols-1 gap-2">
                  {rejectionTemplates.map((template, index) => (
                    <button
                      key={index}
                      onClick={() => setRejectionReason(template)}
                      className="text-left px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-sm text-gray-700 transition-colors"
                    >
                      {template}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="danger"
                  className="flex-1"
                  onClick={handleReject}
                  disabled={actionLoading === selectedListing._id || rejectionReason.length < 10}
                >
                  {actionLoading === selectedListing._id ? 'Processing...' : 
                   selectedListing.status === 'Rejected' ? 'Update Reason' : 'Reject Listing'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowRejectModal(false);
                    setRejectionReason('');
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Listing Details Modal */}
      {showModal && selectedListing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-3xl w-full p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold">Listing Details</h2>
                <Badge variant={
                  selectedListing.status === 'Available' ? 'success' : 
                  selectedListing.status === 'Rejected' ? 'danger' : 'warning'
                }>
                  {selectedListing.status}
                </Badge>
              </div>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-4">
              <img 
                src={selectedListing.image}
                alt={selectedListing.title}
                className="w-full h-64 object-cover rounded-lg"
              />
              
              <div>
                <h3 className="text-2xl font-bold mb-1">{selectedListing.title}</h3>
                <p className="text-gray-600 mb-2">by {selectedListing.author}</p>
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-gray-600 mb-1 font-medium">Description</p>
                <p className="text-gray-900">{selectedListing.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <p className="text-sm text-gray-600">Category</p>
                  <p className="font-semibold">{selectedListing.category}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Condition</p>
                  <p className="font-semibold">{selectedListing.condition}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Listing Type</p>
                  <p className="font-semibold">{selectedListing.listingType}</p>
                </div>
                {selectedListing.price && (
                  <div>
                    <p className="text-sm text-gray-600">Price</p>
                    <p className="font-semibold text-green-600">₹{selectedListing.price}</p>
                  </div>
                )}
                {selectedListing.exchangePreference && (
                  <div className="col-span-2">
                    <p className="text-sm text-gray-600">Exchange Preference</p>
                    <p className="font-semibold">{selectedListing.exchangePreference}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-600">Views</p>
                  <p className="font-semibold">{selectedListing.views}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Likes</p>
                  <p className="font-semibold">{selectedListing.likes?.length || 0}</p>
                </div>
              </div>

              {selectedListing.rejectionReason && (
                <div className="pt-4 border-t bg-red-50 border border-red-200 p-4 rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <p className="text-sm text-red-600 font-semibold flex items-center gap-2">
                      ❌ Rejection Reason:
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openRejectModal(selectedListing)}
                    >
                      ✏️ Edit
                    </Button>
                  </div>
                  <p className="text-red-800">{selectedListing.rejectionReason}</p>
                </div>
              )}

              <div className="pt-4 border-t">
                <p className="text-sm text-gray-600 mb-2 font-medium">Listed By</p>
                <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center gap-3">
                    <img 
                      src={selectedListing.owner?.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedListing.owner?.name)}`}
                      alt={selectedListing.owner?.name}
                      className="w-12 h-12 rounded-full"
                    />
                    <div>
                      <p className="font-semibold">{selectedListing.owner?.name}</p>
                      <p className="text-sm text-gray-500">{selectedListing.owner?.email}</p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.push(`/profile/${selectedListing.owner?._id}`)}
                  >
                    View Profile
                  </Button>
                </div>
              </div>
              
              <div className="flex gap-2 pt-4 flex-wrap">
                {selectedListing.status === 'Pending' && (
                  <>
                    <Button 
                      variant="success" 
                      className="flex-1"
                      onClick={() => handleApprove(selectedListing._id)}
                      disabled={actionLoading === selectedListing._id}
                    >
                      {actionLoading === selectedListing._id ? 'Approving...' : '✅ Approve'}
                    </Button>
                    <Button 
                      variant="danger" 
                      className="flex-1"
                      onClick={() => openRejectModal(selectedListing)}
                    >
                      ❌ Reject
                    </Button>
                  </>
                )}
                
                {selectedListing.status === 'Rejected' && (
                  <>
                    <Button 
                      variant="success" 
                      className="flex-1"
                      onClick={() => handleApprove(selectedListing._id)}
                      disabled={actionLoading === selectedListing._id}
                    >
                      {actionLoading === selectedListing._id ? 'Approving...' : '✅ Re-Approve Listing'}
                    </Button>
                    <Button 
                      variant="warning" 
                      onClick={() => openRejectModal(selectedListing)}
                    >
                      ✏️ Update Reason
                    </Button>
                  </>
                )}

                {selectedListing.status === 'Available' && (
                  <Button 
                    variant="danger" 
                    onClick={() => openRejectModal(selectedListing)}
                  >
                    ❌ Reject Listing
                  </Button>
                )}

                <Button 
                  variant="outline" 
                  onClick={() => router.push(`/books/${selectedListing._id}`)}
                >
                  👁️ View Public Page
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => handleDelete(selectedListing._id)}
                  className="text-red-600 hover:bg-red-50"
                >
                  🗑️ Delete
                </Button>
                <Button variant="outline" onClick={() => setShowModal(false)}>Close</Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
