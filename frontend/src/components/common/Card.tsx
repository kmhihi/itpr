import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={`rounded-xl border border-champagne/25 bg-white p-6 shadow-[0_4px_20px_rgba(48,53,47,0.04)] ${className}`}
    >
      {children}
    </div>
  );
}
