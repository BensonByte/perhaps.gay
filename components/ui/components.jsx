import React from 'react';

export const Label = ({ children, htmlFor, className = '' }) => {
  return (
    <label
      htmlFor={htmlFor}
      className={`block text-sm font-medium text-gray-700 ${className}`}
    >
      {children}
    </label>
  );
};

export const Input = React.forwardRef(({ className = '', ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={`outline-none w-full p-4 h-[50px] rounded-lg border-2 bg-gray-100 text-black focus:border-slate-900 ${className}`}
      {...props}
    />
  );
});

Input.displayName = 'Input';

export const Button = React.forwardRef(({ className = '', children, ...props }, ref) => {
  return (
    <button
      ref={ref}
      className={`px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-700 text-white font-medium ${className}`}
      {...props}
    >
      {children}
    </button>
  );
});

Button.displayName = 'Button'; 