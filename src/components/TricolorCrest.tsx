import React from 'react';

interface TricolorCrestProps {
  primaryColor?: string;
  size?: number;
  className?: string;
}

export const TricolorCrest: React.FC<TricolorCrestProps> = ({
  primaryColor = '#009FE3',
  size = 28,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M18 2L32 7.2V17.4C32 25.4 25.8 31.6 18 34C10.2 31.6 4 25.4 4 17.4V7.2L18 2Z"
        fill="#0D1117"
        stroke={primaryColor}
        strokeWidth="2"
      />
      <clipPath id="crestClip">
        <path d="M18 4.4L29.6 8.7V17.3C29.6 24.1 24.4 29.4 18 31.6C11.6 29.4 6.4 24.1 6.4 17.3V8.7L18 4.4Z" />
      </clipPath>
      <g clipPath="url(#crestClip)">
        <rect x="6" y="4" width="24" height="28" fill={primaryColor} />
        <rect x="6" y="14.5" width="24" height="3" fill="#FFFFFF" />
        <rect x="6" y="17.5" width="24" height="4" fill="#0D1117" />
        <rect x="6" y="21.5" width="24" height="2.5" fill="#FFFFFF" />
      </g>
    </svg>
  );
};
