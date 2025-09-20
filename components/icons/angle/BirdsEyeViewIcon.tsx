import React from 'react';

const BirdsEyeViewIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <circle cx="12" cy="8" r="3" />
    <path d="M12 11c-2.76 0-5 2.24-5 5v1h10v-1c0-2.76-2.24-5-5-5z" />
    <path d="M12 2v2" />
    <path d="m16.24 3.76-1.41 1.41" />
    <path d="M7.76 3.76 9.17 5.17" />
  </svg>
);

export default BirdsEyeViewIcon;