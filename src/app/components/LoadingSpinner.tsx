'use client';

import { useEffect, useState } from 'react';

export default function LoadingSpinner() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Show spinner initially
    setIsLoading(true);

    // Hide spinner once page is fully loaded
    const handleLoad = () => {
      // Small delay to ensure smooth transition
      setTimeout(() => {
        setIsLoading(false);
      }, 300);
    };

    // Check if page is already loaded
    if (document.readyState === 'complete') {
      handleLoad();
    } else {
      window.addEventListener('load', handleLoad);
    }

    // Show spinner when page is about to unload (refresh)
    const handleBeforeUnload = () => {
      setIsLoading(true);
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('load', handleLoad);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm z-50 transition-opacity duration-300">
      <div className="text-center">
        {/* Spinning Circle */}
        <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-solid border-white border-t-transparent mb-4"></div>
        <p className="text-white text-lg">Loading Pitchtalks...</p>
      </div>
    </div>
  );
}

