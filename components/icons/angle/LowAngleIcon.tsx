import React from 'react';

const LowAngleIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="m5 22 7-20 7 20" />
    <path d="M8 14h8" />
    <path d="M6 18h12" />
    <path d="M5 22h14" />
  </svg>
);

export default LowAngleIcon;