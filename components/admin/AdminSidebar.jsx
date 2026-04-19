"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import toast from "react-hot-toast";

export default function AdminSidebar({ collapsed, setCollapsed }) {
  const pathname = usePathname();

  const [loading, setLoading] = useState(false);
  
  // const [users, setUsers] = useState([]);

  const [usersummary, setUserSummary] = useState({
    totalUsers: 0,
    activeUsers: 0,
    suspendedUsers: 0,
    verifiedUsers: 0
  });

  const [summary, setSummary] = useState({
    totalListings: 0,
    pendingListings: 0,
    approvedListings: 0,
    rejectedListings: 0,
  });

  useEffect(() => {
    fetchListings();
    fetchUsers();
  }, []);

  const fetchListings = async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams();
      const res = await fetch(`/api/admin/listings?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setSummary(data.summary);
      } else {
        toast.error(data.error || "Failed to fetch listings");
      }
    } catch (err) {
      console.error("Fetch listings error:", err);
      toast.error("Failed to load listings");
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
  try {
    setLoading(true);

    const params = new URLSearchParams(); // ✅ FIXED

    const res = await fetch(`/api/admin/users?${params.toString()}`);
    const data = await res.json();
  console.log("API RESPONSE:", data);
    if (data.success) {
      
      setUserSummary(data.summary); // ✅ summary only
    } else {
      toast.error(data.error || "Failed to fetch users");
    }
  } catch (err) {
    console.error("Fetch users error:", err);
    toast.error("Failed to load users");
  } finally {
    setLoading(false);
  }
};

  const menuItems = [
    {
      title: "Dashboard",
      href: "/admin",
      badge: null,
    },
    {
      title: "User Management",
      href: "/admin/users",
      badge: usersummary.totalUsers > 0 ? usersummary.totalUsers : null,
    },
    {
      title: "Book Listings",
      href: "/admin/listings",
      badge: summary.pendingListings > 0 ? summary.pendingListings : null,
    },
    {
      title: "Reports & Flags",
      href: "/admin/reports",
      badge: "8",
    },
    {
      title: "Exchanges",
      href: "/admin/exchanges",
      badge: null,
    },
    {
      title: "Forum Management",
      href: "/admin/forum",
      badge: null,
    },
    {
      title: "Analytics",
      href: "/admin/analytics",
      badge: null,
    },
    {
      title: "Settings",
      href: "/admin/settings",
      badge: null,
    },
  ];


  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white transition-all duration-300 z-40 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-700">
        {!collapsed && (
          <Link href="/admin" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center font-bold">
              R
            </div>
            <span className="font-bold text-lg">ReadX Admin</span>
          </Link>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
        >
          <svg
            className={`w-5 h-5 transition-transform ${collapsed ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
            />
          </svg>
        </button>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-2 overflow-y-auto h-[calc(100vh-8rem)]">
        {menuItems.map((item, index) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/admin" && pathname.startsWith(item.href));

          return (
            <Link
              key={index}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all group ${
                isActive
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                  : "hover:bg-gray-700 text-gray-300 hover:text-white"
              }`}
            >
              <span className={collapsed ? "mx-auto" : ""}>{item.icon}</span>
              {!collapsed && (
                <>
                  <span className="flex-1 font-medium">{item.title}</span>
                  {item.badge && (
                    <span className="px-2 py-1 text-xs font-bold bg-red-500 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-700">
        <div className="flex items-center gap-3">
          <img
            src="https://ui-avatars.com/api/?name=Admin&background=0D8ABC&color=fff"
            alt="Admin"
            className="w-10 h-10 rounded-full"
          />
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">Administrator</p>
              <p className="text-xs text-gray-400 truncate">admin@readx.com</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
