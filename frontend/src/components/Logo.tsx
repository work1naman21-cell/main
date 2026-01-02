import React from 'react';

export function Logo({ compact = false }: { compact?: boolean }) {
  if (compact) {
    // Icon-only version (for small spaces like mobile header)
    return (
      <div className="inline-flex items-center">
        <svg
          width="40"
          height="40"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="4" y="8" width="56" height="56" rx="14" fill="#4F46E5" />
          <path d="M22 46V26H26V42H36V46H22Z" fill="white" />
          <path
            d="M30 26H34V46H30V26Z"
            fill="white"
            opacity="0.85"
          />
        </svg>
      </div>
    );
  }

  // Full logo with text + tagline (for sidebar, auth pages)
  return (
    <div className="inline-flex items-center text-slate-900 dark:text-white">
      <svg width="240" height="104" viewBox="0 0 240 104" fill="none" xmlns="http://www.w3.org/2000/svg">
        
        <rect x="6" y="14" width="46" height="46" rx="14" fill="#4F46E5"></rect>
        <path d="M22 46V26H26V42H36V46H22Z" fill="white"></path>
        <path d="M30 26H34V46H30V26Z" fill="white" opacity="0.85"></path>

         <text x="64" y="34" fill="currentColor" font-size="22" font-weight="800" letter-spacing="0.14em" font-family="Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif">
          ELVIS
        </text>

        
        <text x="64" y="54" fill="#64748B" font-size="12" font-weight="500" font-family="Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif">
          Enhanced Lead Virtual
        </text>

        
        <text x="64" y="70" fill="#64748B" font-size="12" font-weight="500" font-family="Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif">
          Intelligent System
        </text>
        
        <text x="64" y="70" fill="#64748B" font-size="12" font-weight="500" font-family="Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif">Intelligent System</text>
      </svg>
    </div>
  );
}



