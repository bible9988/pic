import React from 'react';

const PoseIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <circle cx="12" cy="5" r="1"></circle>
    <path d="M9 20l3-6 3 6"></path>
    <path d="M6 8l6 2 6-2"></path>
    <path d="M12 10v4"></path>
  </svg>
);

export default PoseIcon;
