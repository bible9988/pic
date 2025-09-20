import React from 'react';

const FortyFiveDegreeViewIcon: React.FC<{ className?: string }> = ({ className }) => (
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
    <path d="m14 7-1 3" />
    <path d="M9 10h6l-1 5H9" />
    <path d="M8 19h8" />
    <path d="m15 15-1 4" />
    <path d="m9 15 1 4" />
  </svg>
);

export default FortyFiveDegreeViewIcon;