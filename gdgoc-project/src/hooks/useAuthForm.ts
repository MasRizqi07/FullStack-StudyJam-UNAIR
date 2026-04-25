import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { LoginCredentials, RegisterData, ValidationError } from '@/types';
import { validateEmail, validatePassword, api, announceToScreenReader } from '@/utils/api';

export const useAuthForm = () => {
  const { login, register, error, isLoading } = useAuth();
  const [formData, setFormData] = useState<LoginCredentials | RegisterData>({
    email: '',
    password: '',
    ...(register ? { name: '', confirmPassword: '' } : {})
  });
  const [fieldErrors, setFieldErrors] = useState<ValidationError[]>([]);

  const validateField = useCallback((name: string, value: string) => {
    const errors: ValidationError[] = [];

    switch (name) {
      case 'email':
        if (!value) {
          errors.push({ field: 'email', message: 'Email is required' });
        } else if (!validateEmail(value)) {
          errors.push({ field: 'email', message: 'Please enter a valid email address' });
        }
        break;

      case 'password':
        if (!value) {
          errors.push({ field: 'password', message: 'Password is required' });
        } else {
          const passwordErrors = validatePassword(value);
          errors.push(...passwordErrors);
        }
        break;

      case 'name':
        if (!value) {
          errors.push({ field: 'name', message: 'Name is required' });
        } else if (value.length < 2) {
          errors.push({ field: 'name', message: 'Name must be at least 2 characters' });
        }
        break;

      case 'confirmPassword':
        if (value !== formData.password) {
          errors.push({ field: 'confirmPassword', message: 'Passwords do not match' });
        }
        break;
    }

    return errors;
  }, [formData.password]);

  const updateField = useCallback((name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));

    // Clear field-specific errors when user starts typing
    setFieldErrors(prev => prev.filter(error => error.field !== name));
  }, []);

  const validateForm = useCallback((): boolean => {
    const allErrors: ValidationError[] = [];

    Object.entries(formData).forEach(([name, value]) => {
      const fieldErrors = validateField(name, value);
      allErrors.push(...fieldErrors);
    });

    setFieldErrors(allErrors);
    return allErrors.length === 0;
  }, [formData, validateField]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      announceToScreenReader('Please correct the form errors before submitting');
      return;
    }

    try {
      if ('name' in formData) {
        // Register
        await register(formData as RegisterData);
        announceToScreenReader('Account created successfully');
      } else {
        // Login
        await login(formData as LoginCredentials);
        announceToScreenReader('Logged in successfully');
      }
    } catch (err) {
      announceToScreenReader('Authentication failed. Please try again.');
    }
  }, [formData, validateForm, login, register]);

  return {
    formData,
    fieldErrors,
    isLoading,
    error,
    updateField,
    validateField,
    handleSubmit,
  };
};

export const useLocalStorage = <T>(key: string, initialValue: T) => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback((value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setValue] as const;
};

export const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

export const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async <T>(
    apiCall: () => Promise<T>,
    successMessage?: string
  ): Promise<T | null> => {
    setLoading(true);
    setError(null);

    try {
      const result = await apiCall();
      if (successMessage) {
        announceToScreenReader(successMessage);
      }
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      announceToScreenReader(`Error: ${errorMessage}`);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, execute };
};