import React from 'react';

// FIX: Add onClick prop to support clickable cards.
interface CardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

const Card: React.FC<CardProps> = ({ title, children, className = '', onClick }) => {
  return (
    <div
      className={`bg-white dark:bg-gray-800 shadow-lg rounded-xl ${className} ${onClick ? 'cursor-pointer hover:shadow-xl transition-shadow' : ''}`}
      onClick={onClick}
    >
      {title && (
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-xl leading-6 font-bold text-gray-900 dark:text-gray-100">{title}</h3>
        </div>
      )}
      <div className="px-4 py-5 sm:p-6 text-gray-800 dark:text-gray-300">
        {children}
      </div>
    </div>
  );
};

export default Card;