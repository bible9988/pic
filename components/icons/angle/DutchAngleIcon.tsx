import React from 'react';

const DutchAngleIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <rect x="4" y="2" width="16" height="20" rx="2" transform="rotate(15 12 12)" />
    <circle cx="12" cy="12" r="3" transform="rotate(15 12 12)" />
  </svg>
);

export default DutchAngleIcon;