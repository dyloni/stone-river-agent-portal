import React, { useState } from 'react';

interface FabAction {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
}

interface FABProps {
  actions: FabAction[];
}

const FAB: React.FC<FABProps> = ({ actions }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-20 right-5 md:bottom-8 md:right-8 z-30">
      <div className="relative">
        {/* Action buttons */}
        <div
          className={`absolute bottom-full right-0 mb-4 flex flex-col items-end space-y-2 transition-all duration-300 ${
            isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          {actions.map((action, index) => (
            <div key={index} className="flex items-center space-x-2">
              <span className="bg-white dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-200 px-3 py-1 rounded-md shadow-md">
                {action.label}
              </span>
              <button
                onClick={() => {
                  action.onClick();
                  setIsOpen(false);
                }}
                className="bg-white dark:bg-gray-600 text-gray-800 dark:text-gray-100 w-12 h-12 rounded-full flex items-center justify-center shadow-lg hover:bg-gray-100 dark:hover:bg-gray-500 transition-colors"
              >
                {action.icon}
              </button>
            </div>
          ))}
        </div>

        {/* Main FAB button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-pink-600 text-white w-16 h-16 rounded-full flex items-center justify-center shadow-2xl hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 transition-transform transform hover:scale-105"
        >
          <svg
            className={`w-8 h-8 transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default FAB;