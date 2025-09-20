import React from 'react';

const PointOfViewIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M5.5 16.5A5.5 5.5 0 0 1 11 11h2a5.5 5.5 0 0 1 5.5 5.5" />
    <path d="M15.5 11a2.5 2.5 0 0 1 5 0V22H3v-8a2.5 2.5 0 0 0 5 0" />
    <path d="M8.5 11A2.5 2.5 0 0 0 6 8.5V3h3v5.5A2.5 2.5 0 0 0 8.5 11z" />
    <path d="M15.5 11a2.5 2.5 0 0 1-2.5-2.5V3h3v5.5a2.5 2.5 0 0 1-2.5 2.5z" />
  </svg>
);

export default PointOfViewIcon;