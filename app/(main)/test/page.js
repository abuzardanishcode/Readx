import React from 'react';
import { Database, Server, Globe, Users, BookOpen, MessageSquare, FileText, BarChart3, Shield, Settings } from 'lucide-react';

const ReadXSystemDiagram = () => {
  return (
    <div className="w-full bg-white p-12">
      <div className="max-w-6xl mx-auto">
        {/* Title */}

        {/* User Roles Layer */}
        <div className="border-4 border-slate-900 rounded-sm mb-6">
          <div className="bg-slate-900 px-4 py-2">
            <h2 className="text-white text-lg font-bold text-center tracking-wide">USER ROLES</h2>
          </div>
          <div className="grid grid-cols-3 gap-0 bg-white">
            <div className="border-r-2 border-slate-900 p-4 text-center">
              <div className="font-bold text-slate-900 text-base">VISITOR</div>
            </div>
            <div className="border-r-2 border-slate-900 p-4 text-center">
              <div className="font-bold text-slate-900 text-base">REGISTERED USER</div>
            </div>
            <div className="p-4 text-center">
              <div className="font-bold text-slate-900 text-base">MODERATOR / ADMIN</div>
            </div>
          </div>
        </div>

        {/* Arrows */}
        <div className="flex justify-around mb-6">
          <div className="text-4xl text-slate-900">↓</div>
          <div className="text-4xl text-slate-900">↓</div>
          <div className="text-4xl text-slate-900">↓</div>
        </div>

        {/* Application Modules Layer */}
        <div className="border-4 border-slate-900 rounded-sm mb-6">
          <div className="bg-slate-900 px-4 py-2">
            <h2 className="text-white text-lg font-bold text-center tracking-wide">APPLICATION MODULES</h2>
          </div>
          <div className="bg-white p-4">
            <div className="grid grid-cols-2 gap-4">
              {/* Identity and Access Module */}
              <div className="border-2 border-slate-900 rounded-sm">
                <div className="bg-slate-900 px-3 py-2">
                  <h3 className="font-bold text-white text-sm text-center">IDENTITY AND ACCESS MODULE</h3>
                </div>
                <div className="p-3 bg-white">
                  <ul className="text-xs space-y-1 text-slate-800">
                    <li>• Authentication (Email/Password + Google OAuth)</li>
                    <li>• User Profiles (Avatar, Bio, Verification Status)</li>
                    <li>• Role-Based Access Control</li>
                    <li>• JWT Session Management and Security</li>
                  </ul>
                </div>
              </div>

              {/* Listings Module */}
              <div className="border-2 border-slate-900 rounded-sm">
                <div className="bg-slate-900 px-3 py-2">
                  <h3 className="font-bold text-white text-sm text-center">LISTINGS MODULE</h3>
                </div>
                <div className="p-3 bg-white">
                  <ul className="text-xs space-y-1 text-slate-800">
                    <li>• Book Listings (Title, Author, Condition, Category)</li>
                    <li>• Listing Types (Exchange / Sell / Donate)</li>
                    <li>• Filter and Sort (Category, Type, Distance)</li>
                    <li>• Moderation and Approval Workflow</li>
                  </ul>
                </div>
              </div>

              {/* Forum and Community */}
              <div className="border-2 border-slate-900 rounded-sm">
                <div className="bg-slate-900 px-3 py-2">
                  <h3 className="font-bold text-white text-sm text-center">FORUM AND COMMUNITY</h3>
                </div>
                <div className="p-3 bg-white">
                  <ul className="text-xs space-y-1 text-slate-800">
                    <li>• Post Types (Request, Offer, Discussion)</li>
                    <li>• Interactions (Comments, Likes, Flags)</li>
                    <li>• Community Engagement</li>
                    <li>• Moderator Approval System</li>
                  </ul>
                </div>
              </div>

              {/* Messaging Module */}
              <div className="border-2 border-slate-900 rounded-sm">
                <div className="bg-slate-900 px-3 py-2">
                  <h3 className="font-bold text-white text-sm text-center">MESSAGING MODULE</h3>
                </div>
                <div className="p-3 bg-white">
                  <ul className="text-xs space-y-1 text-slate-800">
                    <li>• One-to-One Communication</li>
                    <li>• Message Threads and Timestamps</li>
                    <li>• Private Secure Conversations</li>
                    <li>• Real-time Updates (Planned)</li>
                  </ul>
                </div>
              </div>

              {/* Admin Dashboard */}
              <div className="border-2 border-slate-900 rounded-sm">
                <div className="bg-slate-900 px-3 py-2">
                  <h3 className="font-bold text-white text-sm text-center">ADMIN AND MODERATION DASHBOARD</h3>
                </div>
                <div className="p-3 bg-white">
                  <ul className="text-xs space-y-1 text-slate-800">
                    <li>• User Management (Verify, Suspend, Reactivate)</li>
                    <li>• Listings Approval and Rejection</li>
                    <li>• Reports and Flags Management</li>
                    <li>• Forum Management and Governance</li>
                  </ul>
                </div>
              </div>

              {/* Analytics Module */}
              <div className="border-2 border-slate-900 rounded-sm">
                <div className="bg-slate-900 px-3 py-2">
                  <h3 className="font-bold text-white text-sm text-center">ANALYTICS MODULE</h3>
                </div>
                <div className="p-3 bg-white">
                  <ul className="text-xs space-y-1 text-slate-800">
                    <li>• KPIs (Total Users, Active Users, Listings, Exchanges)</li>
                    <li>• Interactive Charts and Trend Visualizations</li>
                    <li>• Leaderboard (Top Users, Cities, Categories)</li>
                    <li>• Data-Driven Insights for Community Health</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Arrow */}
        <div className="text-center mb-6">
          <div className="text-4xl text-slate-900">↓</div>
        </div>

        {/* Backend Infrastructure Layer */}
        <div className="border-4 border-slate-900 rounded-sm mb-6">
          <div className="bg-slate-900 px-4 py-2">
            <h2 className="text-white text-lg font-bold text-center tracking-wide">BACKEND INFRASTRUCTURE</h2>
          </div>
          <div className="grid grid-cols-3 gap-0 bg-white">
            <div className="border-r-2 border-slate-900 p-6 text-center">
              <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-white font-bold text-2xl">API</span>
              </div>
              <h3 className="font-bold text-slate-900 mb-1 text-sm">Express.js Backend</h3>
              <p className="text-xs text-slate-700">RESTful APIs and Business Logic</p>
            </div>
            <div className="border-r-2 border-slate-900 p-6 text-center">
              <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-white font-bold text-2xl">DB</span>
              </div>
              <h3 className="font-bold text-slate-900 mb-1 text-sm">MongoDB Database</h3>
              <p className="text-xs text-slate-700">Data Storage and Management</p>
            </div>
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-white font-bold text-2xl">UI</span>
              </div>
              <h3 className="font-bold text-slate-900 mb-1 text-sm">Next.js Frontend</h3>
              <p className="text-xs text-slate-700">User Interface and Experience</p>
            </div>
          </div>
        </div>

        {/* Arrow */}
        <div className="text-center mb-6">
          <div className="text-4xl text-slate-900">↓</div>
        </div>

        {/* External Services Layer */}
        <div className="border-4 border-slate-900 rounded-sm">
          <div className="bg-slate-900 px-4 py-2">
            <h2 className="text-white text-lg font-bold text-center tracking-wide">EXTERNAL SERVICES</h2>
          </div>
          <div className="grid grid-cols-3 gap-0 bg-white">
            <div className="border-r-2 border-slate-900 p-5 text-center">
              <h3 className="font-bold text-slate-900 mb-1 text-sm">Google OAuth 2.0</h3>
              <p className="text-xs text-slate-700">Authentication Service</p>
            </div>
            <div className="border-r-2 border-slate-900 p-5 text-center">
              <h3 className="font-bold text-slate-900 mb-1 text-sm">Cloudinary</h3>
              <p className="text-xs text-slate-700">Image Storage and CDN</p>
            </div>
            <div className="p-5 text-center">
              <h3 className="font-bold text-slate-900 mb-1 text-sm">OpenCage API</h3>
              <p className="text-xs text-slate-700">Geolocation Service</p>
            </div>
          </div>
        </div>

        <div className="text-center mb-8">
          <h2 className="text-xl font-semibold text-slate-700">System Components Diagram</h2>
        </div>
      </div>
    </div>
  );
};

export default ReadXSystemDiagram;