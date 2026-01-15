'use client';

import Link from 'next/link';
import { useSession, signIn, signOut } from 'next-auth/react';

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="bg-white shadow-md">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="text-2xl font-bold text-blue-600">
            ReadX
          </Link>

          <div className="flex items-center gap-6">
            <Link href="/books" className="hover:text-blue-600 transition">
              Browse Books
            </Link>
            <Link href="/list-book" className="hover:text-blue-600 transition">
              List a Book
            </Link>
            <Link href="/forum" className="hover:text-blue-600 transition">
              Forum
            </Link>

            {session ? (
              <div className="flex items-center gap-4">
                <span className="text-gray-700">Hi, {session.user.name}</span>
                <button
                  onClick={() => signOut()}
                  className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => signIn()}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
