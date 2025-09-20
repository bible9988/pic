import React from 'react';

const HighAngleIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M5 2h14" />
    <path d="M6 6h12" />
    <path d="M8 10h8" />
    <path d="M19 2 12 22 5 2" />
  </svg>
);

export default HighAngleIcon;