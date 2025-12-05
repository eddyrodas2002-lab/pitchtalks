export default function Loading() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-900 z-50">
      <div className="text-center">
        {/* Spinning Circle */}
        <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-solid border-white border-t-transparent mb-4"></div>
        <p className="text-white text-lg">Loading Pitchtalks...</p>
      </div>
    </div>
  );
}


