'use client';

import { useState } from 'react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

const REPORTS_DATA = [
  {
    id: '1',
    type: 'Book Listing',
    title: 'Misleading book condition',
    description: 'The book was listed as "Like New" but arrived in poor condition with torn pages.',
    reportedBy: { name: 'Amit Patel', email: 'amit@example.com' },
    reportedUser: { name: 'Suspicious Seller', email: 'suspicious@example.com' },
    reportedContent: 'Book ID: 123 - "Advanced Python"',
    reason: 'Misleading information',
    status: 'pending',
    priority: 'high',
    submittedDate: '2025-11-01T10:30:00',
    evidence: 'Photos attached showing actual condition'
  },
  {
    id: '2',
    type: 'Forum Post',
    title: 'Spam in discussion forum',
    description: 'User is posting promotional links repeatedly in multiple threads.',
    reportedBy: { name: 'Sneha Reddy', email: 'sneha@example.com' },
    reportedUser: { name: 'Spammer123', email: 'spam@example.com' },
    reportedContent: 'Forum Post: "Check out this amazing deal..."',
    reason: 'Spam',
    status: 'under_review',
    priority: 'medium',
    submittedDate: '2025-10-31T15:20:00',
    evidence: 'Multiple similar posts in different threads'
  },
  {
    id: '3',
    type: 'User Behavior',
    title: 'Inappropriate messages',
    description: 'User is sending harassing messages to other members.',
    reportedBy: { name: 'Priya Sharma', email: 'priya@example.com' },
    reportedUser: { name: 'Toxic User', email: 'toxic@example.com' },
    reportedContent: 'Chat messages with offensive language',
    reason: 'Harassment',
    status: 'resolved',
    priority: 'high',
    submittedDate: '2025-10-30T09:15:00',
    evidence: 'Screenshots of conversations',
    resolution: 'User suspended for 30 days'
  }
];

export default function ReportsManagement() {
  const [reports, setReports] = useState(REPORTS_DATA);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [selectedReport, setSelectedReport] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Filter reports
  const filteredReports = reports.filter(report => {
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || report.priority === priorityFilter;
    return matchesStatus && matchesPriority;
  });

  // Actions
  const handleInvestigate = (reportId) => {
    setReports(reports.map(r => 
      r.id === reportId ? { ...r, status: 'under_review' } : r
    ));
    alert('Report marked as under investigation');
  };

  const handleResolve = async (reportId) => {
    const action = prompt('Enter action taken:');
    if (!action) return;
    
    // API: await fetch(`/api/admin/reports/${reportId}/resolve`, { 
    //   method: 'POST', 
    //   body: JSON.stringify({ resolution: action }) 
    // });
    
    setReports(reports.map(r => 
      r.id === reportId ? { ...r, status: 'resolved', resolution: action } : r
    ));
    alert('Report resolved successfully!');
  };

  const handleDismiss = async (reportId) => {
    if (!confirm('Are you sure you want to dismiss this report?')) return;
    
    // API: await fetch(`/api/admin/reports/${reportId}/dismiss`, { method: 'POST' });
    setReports(reports.filter(r => r.id !== reportId));
    alert('Report dismissed');
  };

  const handleTakeAction = (reportId) => {
    const actions = ['Suspend User', 'Remove Content', 'Issue Warning', 'Ban User'];
    const action = prompt(`Select action:\n${actions.map((a, i) => `${i+1}. ${a}`).join('\n')}`);
    
    if (action) {
      alert(`Action taken: ${actions[parseInt(action) - 1] || 'Custom action'}`);
      handleResolve(reportId);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Reports & Flags Management</h1>
        <p className="text-gray-600">Review and handle reported content and user behavior</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Total Reports</p>
          <p className="text-3xl font-bold text-gray-900">{reports.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Pending</p>
          <p className="text-3xl font-bold text-orange-600">
            {reports.filter(r => r.status === 'pending').length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Under Review</p>
          <p className="text-3xl font-bold text-blue-600">
            {reports.filter(r => r.status === 'under_review').length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Resolved</p>
          <p className="text-3xl font-bold text-green-600">
            {reports.filter(r => r.status === 'resolved').length}
          </p>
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
            <option value="under_review">Under Review</option>
            <option value="resolved">Resolved</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
        </div>
      </Card>

      {/* Reports List */}
      <div className="space-y-4">
        {filteredReports.map((report) => (
          <Card key={report.id} className="p-6 border-l-4" style={{
            borderLeftColor: report.priority === 'high' ? '#DC2626' : report.priority === 'medium' ? '#F59E0B' : '#10B981'
          }}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <Badge variant="primary" size="sm">{report.type}</Badge>
                  <Badge variant={
                    report.status === 'resolved' ? 'success' :
                    report.status === 'under_review' ? 'primary' : 'warning'
                  } size="sm">
                    {report.status.replace('_', ' ')}
                  </Badge>
                  <Badge variant={
                    report.priority === 'high' ? 'danger' :
                    report.priority === 'medium' ? 'warning' : 'default'
                  } size="sm">
                    {report.priority} priority
                  </Badge>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{report.title}</h3>
                <p className="text-gray-700 mb-3">{report.description}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600 mb-1">Reported By</p>
                <p className="font-semibold text-gray-900">{report.reportedBy.name}</p>
                <p className="text-sm text-gray-500">{report.reportedBy.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Reported User</p>
                <p className="font-semibold text-gray-900">{report.reportedUser.name}</p>
                <p className="text-sm text-gray-500">{report.reportedUser.email}</p>
              </div>
            </div>

            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Reason</p>
              <p className="font-medium text-red-900">{report.reason}</p>
              <p className="text-sm text-gray-700 mt-2">{report.reportedContent}</p>
            </div>

            {report.resolution && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Resolution</p>
                <p className="font-medium text-green-900">{report.resolution}</p>
              </div>
            )}

            <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
              <span>Submitted: {new Date(report.submittedDate).toLocaleString()}</span>
            </div>

            <div className="flex gap-2">
              {report.status === 'pending' && (
                <>
                  <Button 
                    variant="primary" 
                    size="sm"
                    onClick={() => handleInvestigate(report.id)}
                  >
                    Investigate
                  </Button>
                  <Button 
                    variant="success" 
                    size="sm"
                    onClick={() => handleTakeAction(report.id)}
                  >
                    Take Action
                  </Button>
                </>
              )}
              {report.status === 'under_review' && (
                <Button 
                  variant="success" 
                  size="sm"
                  onClick={() => handleResolve(report.id)}
                >
                  Mark Resolved
                </Button>
              )}
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  setSelectedReport(report);
                  setShowModal(true);
                }}
              >
                View Details
              </Button>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => handleDismiss(report.id)}
                className="text-red-600 hover:bg-red-50"
              >
                Dismiss
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Report Details Modal */}
      {showModal && selectedReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-3xl w-full p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-2xl font-bold">Report Details</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex gap-2">
                <Badge variant="primary">{selectedReport.type}</Badge>
                <Badge variant={selectedReport.priority === 'high' ? 'danger' : 'warning'}>
                  {selectedReport.priority} priority
                </Badge>
              </div>

              <div>
                <h3 className="text-xl font-bold mb-2">{selectedReport.title}</h3>
                <p className="text-gray-700">{selectedReport.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Reported By</p>
                  <p className="font-semibold">{selectedReport.reportedBy.name}</p>
                  <p className="text-sm text-gray-500">{selectedReport.reportedBy.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Reported User</p>
                  <p className="font-semibold">{selectedReport.reportedUser.name}</p>
                  <p className="text-sm text-gray-500">{selectedReport.reportedUser.email}</p>
                </div>
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-gray-600 mb-1">Reported Content</p>
                <p className="font-medium">{selectedReport.reportedContent}</p>
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-gray-600 mb-1">Evidence</p>
                <p className="text-gray-700">{selectedReport.evidence}</p>
              </div>

              {selectedReport.resolution && (
                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-600 mb-1">Resolution</p>
                  <p className="font-medium text-green-700">{selectedReport.resolution}</p>
                </div>
              )}
              
              <div className="flex gap-2 pt-4">
                <Button variant="outline" onClick={() => setShowModal(false)}>Close</Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
