import React from 'react';

const FaceSwapIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M14 9.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z" />
    <path d="M12 13.5a7 7 0 0 0-7 7h14a7 7 0 0 0-7-7z" />
    <path d="M15 2l2 2-2 2" />
    <path d="M9 10l-2-2 2-2" />
    <path d="M17 4h-2" />
    <path d="M9 8h2" />
  </svg>
);

export default FaceSwapIcon;
