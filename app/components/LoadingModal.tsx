'use client'

import { ClipLoader } from 'react-spinners'

const LoadingModal = () => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
      
      {/* Spinner */}
      <div className="relative z-10 flex flex-col items-center gap-4">
        <ClipLoader color="#a855f7" size={50} />
        <p className="text-white text-sm font-medium animate-pulse">
          Please wait...
        </p>
      </div>
    </div>
  )
}

export default LoadingModal