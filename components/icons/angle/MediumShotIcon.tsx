import React from 'react';

const MediumShotIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M12 17v1" />
    <path d="M10 14h4" />
    <path d="M12 3a2 2 0 0 1-2 2 2 2 0 0 1-2-2" />
    <path d="M12 3a2 2 0 0 0 2 2 2 2 0 0 0 2-2" />
    <rect x="3" y="1" width="18" height="22" rx="2" stroke-dasharray="4 4" stroke-width="1.5" />
  </svg>
);

export default MediumShotIcon;