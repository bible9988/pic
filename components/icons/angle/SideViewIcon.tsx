import React from 'react';

const SideViewIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <circle cx="10" cy="5" r="2" />
    <path d="M12 7h-2.5a2.5 2.5 0 0 0 0 5h0a2.5 2.5 0 0 1 0 5" />
    <path d="M10 17v-1" />
    <path d="M10 13v-1" />
    <path d="M10 17a2 2 0 0 1-2 2h0a2 2 0 0 1-2-2" />
  </svg>
);

export default SideViewIcon;