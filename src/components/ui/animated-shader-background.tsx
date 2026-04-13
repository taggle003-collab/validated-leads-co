import React from 'react';

const AnimatedShaderBackground = () => {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden" style={{ pointerEvents: 'none' }}>
      {/* Radial green glow blobs with CSS animations */}
      <div
        className="absolute w-[600px] h-[600px] rounded-full opacity-20 blur-[120px]"
        style={{
          background: 'hsl(145 65% 52%)',
          top: '10%',
          left: '20%',
          animation: 'float-blob-1 12s ease-in-out infinite',
        }}
      />
      <div
        className="absolute w-[500px] h-[500px] rounded-full opacity-15 blur-[100px]"
        style={{
          background: 'hsl(145 65% 42%)',
          top: '30%',
          right: '10%',
          animation: 'float-blob-2 15s ease-in-out infinite',
        }}
      />
      <div
        className="absolute w-[400px] h-[400px] rounded-full opacity-10 blur-[80px]"
        style={{
          background: 'hsl(145 65% 52%)',
          bottom: '10%',
          left: '40%',
          animation: 'float-blob-3 18s ease-in-out infinite',
        }}
      />
    </div>
  );
};

export default AnimatedShaderBackground;
