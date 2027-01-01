import React from 'react';

export const PizzaSvg = () => (
    <svg width="100%" height="100%" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M50 10L10 80C10 80 30 90 50 90C70 90 90 80 90 80L50 10Z" fill="#F4D03F" />
        <path d="M50 10L10 80L15 85L50 15L85 85L90 80L50 10Z" fill="#D35400" fillOpacity="0.2" />
        <circle cx="40" cy="50" r="4" fill="#E74C3C" />
        <circle cx="60" cy="50" r="4" fill="#E74C3C" />
        <circle cx="50" cy="70" r="4" fill="#E74C3C" />
        <circle cx="45" cy="35" r="3" fill="#E74C3C" />
        <circle cx="55" cy="35" r="3" fill="#E74C3C" />
    </svg>
);

export const BurgerSvg = () => (
    <svg width="100%" height="100%" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 50C20 30 80 30 80 50H20Z" fill="#D35400" />
        <path d="M20 70C20 85 80 85 80 70H20Z" fill="#D35400" />
        <rect x="15" y="50" width="70" height="10" rx="5" fill="#F1C40F" />
        <rect x="15" y="60" width="70" height="10" rx="3" fill="#8E44AD" />
    </svg>
);
