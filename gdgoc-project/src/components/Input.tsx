import React, { useId } from 'react';
import { InputProps } from '@/types';
import '@/styles/components/input.css';

const Input: React.FC<InputProps> = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  required = false,
  placeholder,
  disabled = false,
  ariaDescribedBy,
  ...props
}) => {
  const inputId = useId();
  const errorId = useId();
  const describedBy = error ? errorId : ariaDescribedBy;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Allow form submission on Enter for single inputs
    if (e.key === 'Enter' && type !== 'textarea') {
      const form = e.currentTarget.form;
      if (form) {
        const submitButton = form.querySelector('button[type="submit"], input[type="submit"]') as HTMLButtonElement | HTMLInputElement;
        if (submitButton) {
          submitButton.click();
        }
      }
    }
  };

  return (
    <div className="input-group">
      <label
        htmlFor={inputId}
        className={`input-label ${required ? 'input-label-required' : ''}`}
      >
        {label}
        {required && (
          <span className="sr-only"> (required)</span>
        )}
      </label>

      <input
        id={inputId}
        name={name}
        type={type}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`input-field ${error ? 'input-field-error' : ''} ${disabled ? 'input-field-disabled' : ''}`}
        {...props}
      />

      {error && (
        <div
          id={errorId}
          className="input-error"
          role="alert"
          aria-live="polite"
        >
          {error}
        </div>
      )}
    </div>
  );
};

export default Input;