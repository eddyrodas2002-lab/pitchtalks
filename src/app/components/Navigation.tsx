'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navigation() {
  const pathname = usePathname();

  // Hide navigation on pitchtalks page
  if (pathname?.startsWith('/pitchtalks')) {
    return null;
  }

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200 fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo/Brand */}
          <div className="flex-shrink-0">
            <Link href="/pitchtalks" className="text-2xl font-bold text-green-600">
              Pitchtalks
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="flex space-x-1">
            <Link
              href="/pitchtalks"
              className="px-4 py-2 rounded-md text-sm font-medium transition-colors bg-green-600 text-white hover:bg-green-700"
            >
              Play Game
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

