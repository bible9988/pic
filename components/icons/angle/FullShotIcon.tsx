import React from 'react';

const FullShotIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <circle cx="12" cy="5" r="1" />
    <path d="M9 20l3-6 3 6" />
    <path d="M6 8l6 2 6-2" />
    <path d="M12 10v4" />
    <rect x="3" y="1" width="18" height="22" rx="2" stroke-dasharray="4 4" stroke-width="1.5" />
  </svg>
);

export default FullShotIcon;