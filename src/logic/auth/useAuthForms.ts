import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { MIN_PASSWORD_LENGTH } from './authService';

// Form state and validation for creating the master password.
export function useSetupPasswordForm() {
  const { biometricAvailable, setupPassword } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [enableBio, setEnableBio] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit() {
    if (isLoading) return;
    setErrorMessage(null);

    if (password.length < MIN_PASSWORD_LENGTH) {
      setErrorMessage(
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
      );
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    const result = await setupPassword(password, enableBio);
    setIsLoading(false);

    if (!result.ok) {
      setErrorMessage(result.error);
      return;
    }

    setPassword('');
    setConfirmPassword('');
  }

  return {
    biometricAvailable,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    enableBio,
    setEnableBio,
    isLoading,
    errorMessage,
    handleSubmit,
  };
}

// Form state and actions for unlocking the app.
export function useUnlockForm() {
  const { biometricEnabled, unlockBiometrics, unlockPassword } = useAuth();
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handlePasswordUnlock() {
    if (isLoading) return;

    if (!password) {
      setErrorMessage('Enter your password to unlock.');
      return;
    }

    setErrorMessage(null);
    setIsLoading(true);
    const result = await unlockPassword(password);
    setIsLoading(false);

    if (!result.ok) {
      setErrorMessage(result.error);
      return;
    }

    setPassword('');
  }

  async function handleBiometricUnlock() {
    if (isLoading) return;

    setErrorMessage(null);
    setIsLoading(true);
    const result = await unlockBiometrics();
    setIsLoading(false);

    if (!result.ok) {
      setErrorMessage(result.error);
    }
  }

  return {
    biometricEnabled,
    password,
    setPassword,
    isLoading,
    errorMessage,
    handlePasswordUnlock,
    handleBiometricUnlock,
  };
}
