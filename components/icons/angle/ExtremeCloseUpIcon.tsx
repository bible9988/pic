import React from 'react';

const ExtremeCloseUpIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
     <rect x="3" y="1" width="18" height="22" rx="2" stroke-dasharray="4 4" stroke-width="1.5" />
  </svg>
);

export default ExtremeCloseUpIcon;