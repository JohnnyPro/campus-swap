'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from './ui/button';
import { usePathname } from 'next/navigation';
import { Sparkles } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  return (
    <nav className="border-b border-purple-100 bg-white/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link href="/" className="flex items-center gap-2 text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent hover:from-purple-700 hover:to-pink-700 transition-all">
            <Sparkles className="h-6 w-6 text-purple-600" />
            CampusSwap
          </Link>

          <div className="flex items-center gap-6">
            {user ? (
              <>
                <Link
                  href="/shop"
                  className={`text-sm font-medium ${
                    pathname === '/shop'
                      ? 'text-purple-700 font-semibold'
                      : 'text-gray-600 hover:text-purple-600'
                  } transition-colors`}
                >
                  Shop
                </Link>
                <Link
                  href="/my-stuffs"
                  className={`text-sm font-medium ${
                    pathname === '/my-stuffs'
                      ? 'text-purple-700 font-semibold'
                      : 'text-gray-600 hover:text-purple-600'
                  } transition-colors`}
                >
                  My Stuffs
                </Link>
                <Link
                  href="/profile"
                  className={`text-sm font-medium ${
                    pathname === '/profile'
                      ? 'text-purple-700 font-semibold'
                      : 'text-gray-600 hover:text-purple-600'
                  } transition-colors`}
                >
                  Profile
                </Link>
                <Button variant="outline" onClick={logout} size="sm" className="border-purple-200 hover:bg-purple-50">
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="hover:bg-purple-50 hover:text-purple-700">
                    Login
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm" className="shadow-lg shadow-purple-500/20">Sign Up</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
