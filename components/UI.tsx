import React, { FC, ReactNode } from 'react';
import { XIcon } from './Icons';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  isLoading?: boolean;
}

export const Button: FC<ButtonProps> = ({ children, variant = 'primary', isLoading = false, className = '', ...props }) => {
  const baseClasses = 'px-4 py-2 rounded-md font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center';
  const variantClasses = {
    primary: 'bg-accent hover:bg-indigo-500 text-white',
    secondary: 'bg-secondary hover:bg-gray-600 text-light',
    ghost: 'bg-transparent hover:bg-secondary text-light'
  };

  return (
    <button className={`${baseClasses} ${variantClasses[variant]} ${className}`} disabled={isLoading} {...props}>
      {isLoading ? <Spinner /> : children}
    </button>
  );
};

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  endIcon?: ReactNode;
}

export const Input: FC<InputProps> = ({ label, id, endIcon, ...props }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-medium mb-1">{label}</label>
    <div className="relative">
        <input 
            id={id} 
            className={`w-full bg-secondary border border-gray-600 rounded-md p-2 text-light focus:ring-2 focus:ring-accent focus:border-accent ${endIcon ? 'pr-10' : ''}`} 
            {...props} 
        />
        {endIcon && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                {endIcon}
            </div>
        )}
    </div>
  </div>
);

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
}

export const TextArea: FC<TextAreaProps> = ({ label, id, ...props }) => (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-medium mb-1">{label}</label>
      <textarea id={id} className="w-full bg-secondary border border-gray-600 rounded-md p-2 text-light focus:ring-2 focus:ring-accent focus:border-accent" {...props} />
    </div>
);


export const Spinner = () => (
  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
);

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export const Modal: FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="bg-secondary rounded-lg shadow-xl w-full max-w-md p-6 m-4" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-light">{title}</h2>
          <button onClick={onClose} className="text-medium hover:text-light">
            <XIcon />
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
};

interface TagProps {
    children: ReactNode;
}

export const Tag: FC<TagProps> = ({ children }) => (
    <span className="bg-accent/20 text-accent text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full">
        {children}
    </span>
);