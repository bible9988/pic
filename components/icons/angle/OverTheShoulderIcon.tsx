import React from 'react';

const OverTheShoulderIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <circle cx="18" cy="8" r="3" />
    <path d="M21 13.63V21h-6v-7.37" />
    <path d="M3.5 17.5a8.5 8.5 0 1 1 9.5-12.8" />
    <path d="M3 21v-4.5" />
  </svg>
);

export default OverTheShoulderIcon;