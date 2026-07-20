import React from 'react';

export const Logo = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M256 64C150 64 64 150 64 256C64 362 150 448 256 448C315 448 368 421 403 378" stroke="#0F2A4A" strokeWidth="48" strokeLinecap="round" />
    <path d="M448 256C448 185 409 123 349 89" stroke="#F59E0B" strokeWidth="48" strokeLinecap="round" />
    {/* Buildings */}
    <rect x="180" y="200" width="40" height="200" fill="#0F2A4A" />
    <rect x="230" y="150" width="50" height="250" fill="#2563EB" />
    <rect x="290" y="240" width="40" height="160" fill="#94A3B8" />
    {/* Crane */}
    <path d="M360 280 L360 120 L440 120 M360 160 L320 160" stroke="#F59E0B" strokeWidth="12" strokeLinecap="round" />
    <line x1="420" y1="120" x2="420" y2="180" stroke="#F59E0B" strokeWidth="4" />
    <circle cx="420" cy="184" r="6" fill="#F59E0B" />
  </svg>
);
