import { useState } from 'react';
import { SubscribeResponse } from '@/lib/validations/subscription';

type UseSubscribeReturn = {
  email: string;
  setEmail: (email: string) => void;
  isLoading: boolean;
  error: string | null;
  success: boolean;
  successMessage: string | null;
  submitEmail: () => Promise<void>;
  reset: () => void;
};

type UseSubscribeOptions = {
  apiEndpoint?: string;
};

export function useSubscribe(options: UseSubscribeOptions = {}): UseSubscribeReturn {
  const { apiEndpoint = '/api/subscribe' } = options;

  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const reset = () => {
    setEmail('');
    setError(null);
    setSuccess(false);
    setSuccessMessage(null);
  };

  const submitEmail = async () => {
    // Reset states
    setError(null);
    setSuccess(false);
    setSuccessMessage(null);

    // Basic client-side validation
    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data: SubscribeResponse = await response.json();

      if (data.success) {
        setSuccess(true);
        setSuccessMessage(data.message);
        setEmail(''); // Clear input on success
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    email,
    setEmail,
    isLoading,
    error,
    success,
    successMessage,
    submitEmail,
    reset,
  };
}
