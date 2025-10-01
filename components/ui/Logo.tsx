import React from 'react';

interface LogoProps {
    className?: string;
}

const Logo: React.FC<LogoProps> = ({ className = '' }) => {
    return (
        <div className={`flex items-center space-x-2 ${className}`}>
            <svg
                width="40"
                height="40"
                viewBox="0 0 40 40"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="text-pink-600 dark:text-pink-400"
            >
                <path
                    d="M10 30C10 24.4772 14.4772 20 20 20C25.5228 20 30 15.5228 30 10"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <path
                    d="M20 30C20 24.4772 24.4772 20 30 20"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <path
                    d="M10 20C10 14.4772 14.4772 10 20 10"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
            <span className="text-2xl font-bold text-gray-800 dark:text-gray-100 tracking-tight">
                StoneRiver
            </span>
        </div>
    );
};

export default Logo;
