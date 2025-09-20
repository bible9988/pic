import React from 'react';

const FrontViewIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <circle cx="12" cy="5" r="2" />
    <path d="M10 9a2 2 0 0 0-2 2v1h8v-1a2 2 0 0 0-2-2Z" />
    <path d="M12 12v7" />
    <path d="M9 19h6" />
    <path d="M10 16h4" />
  </svg>
);

export default FrontViewIcon;