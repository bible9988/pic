import React from 'react';

const WideShotIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0" />
    <path d="M10.5 16.5 12 14l1.5 2.5" />
    <path d="M9 10.5 12 12l3-1.5" />
    <path d="M12 13v1" />
    <rect x="3" y="3" width="18" height="18" rx="2" />
  </svg>
);

export default WideShotIcon;