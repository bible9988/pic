import React from 'react';

const CowboyShotIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <circle cx="12" cy="6" r="2" />
    <path d="M15 10c-2.07 0-4.23-1.09-5-2.5" />
    <path d="M9 10c2.07 0 4.23-1.09 5-2.5" />
    <path d="M12 8v4" />
    <path d="M9 16h6" />
    <path d="M10 12h4v4h-4z" />
    <rect x="3" y="1" width="18" height="22" rx="2" stroke-dasharray="4 4" stroke-width="1.5" />
  </svg>
);

export default CowboyShotIcon;