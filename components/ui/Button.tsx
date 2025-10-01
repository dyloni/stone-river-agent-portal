import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'danger';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: ButtonVariant;
}

const baseStyles = 'inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-semibold rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors';

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'text-white bg-pink-600 hover:bg-pink-700 focus:ring-pink-500',
  secondary: 'text-pink-700 bg-pink-100 hover:bg-pink-200 focus:ring-pink-500',
  danger: 'text-white bg-red-600 hover:bg-red-700 focus:ring-red-500',
};

const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', className, ...props }) => {
  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;