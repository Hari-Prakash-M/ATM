
import { useState, useCallback } from 'react';
import { Screen, CardSlotStatus } from '../types';
import { sendOtp, verifyOtp } from '../services/mockApi';

const INITIAL_BALANCE = 5000;

export const useAtm = () => {
  const [screen, setScreen] = useState<Screen>(Screen.LOGIN);
  const [balance, setBalance] = useState<number>(INITIAL_BALANCE);
  const [loggedInEmail, setLoggedInEmail] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [cardSlotStatus, setCardSlotStatus] = useState<CardSlotStatus>('idle');
  const [lastTransaction, setLastTransaction] = useState<{type: string, amount: number} | null>(null);

  const resetError = useCallback(() => setError(''), []);
  const resetMessage = useCallback(() => setMessage(''), []);
  const resetTransaction = useCallback(() => setLastTransaction(null), []);
  
  const handleLogin = useCallback((email: string) => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    resetError();
    setLoggedInEmail(email);
    setScreen(Screen.HOME);
  }, [resetError]);

  const handleInsertCard = useCallback(async () => {
    resetError();
    resetMessage();
    resetTransaction();
    setIsLoading(true);
    setCardSlotStatus('active');
    
    // Simulate card scanning
    await new Promise(resolve => setTimeout(resolve, 2500));

    const res = await sendOtp(loggedInEmail);
    setIsLoading(false);
    if (res.success) {
      setScreen(Screen.OTP_INPUT);
    } else {
      setCardSlotStatus('error');
      setError(res.message || 'Could not send OTP. Please try again.');
    }
  }, [resetError, resetMessage, resetTransaction, loggedInEmail]);
  
  const handleOtpSubmit = useCallback(async (otp: string) => {
    resetError();
    setIsLoading(true);
    const res = await verifyOtp(loggedInEmail, otp);
    setIsLoading(false);
    if (res.success) {
      setCardSlotStatus('success');
      setScreen(Screen.OPERATIONS);
    } else {
      setCardSlotStatus('error');
      setError(res.message);
    }
  }, [resetError, loggedInEmail]);
  
  const goToOperations = useCallback(() => {
    resetError();
    resetMessage();
    setScreen(Screen.OPERATIONS);
  }, [resetError, resetMessage]);
  
  const handleLogout = useCallback(() => {
    setScreen(Screen.LOGIN);
    setLoggedInEmail('');
    setCardSlotStatus('idle');
    setBalance(INITIAL_BALANCE);
    resetError();
    resetMessage();
    setLastTransaction(null);
  }, [resetError, resetMessage]);

  const handleCancel = useCallback(() => {
    if(screen === Screen.OTP_INPUT) {
        // Cancel from OTP screen should go back to home, not log out
        setScreen(Screen.HOME);
        setCardSlotStatus('idle');
        resetError();
    } else {
        goToOperations();
    }
  }, [screen, goToOperations, resetError]);

  const goToWithdraw = useCallback(() => {
    resetError();
    resetMessage();
    setScreen(Screen.WITHDRAW);
  }, [resetError, resetMessage]);

  const goToDeposit = useCallback(() => {
    resetError();
    resetMessage();
    setScreen(Screen.DEPOSIT);
  }, [resetError, resetMessage]);

  const goToCheckBalance = useCallback(() => {
    resetError();
    resetMessage();
    setScreen(Screen.BALANCE);
  }, [resetError, resetMessage]);

  const handleWithdraw = useCallback((amount: number) => {
    if (amount <= 0) {
      setError('Invalid amount.');
      return;
    }
    if (amount > balance) {
      setError('Insufficient funds.');
      return;
    }
    setBalance(prev => prev - amount);
    setLastTransaction({type: 'Withdrawal', amount});
    setMessage(`Successfully withdrew $${amount}.`);
    setScreen(Screen.FINAL);
  }, [balance]);

  const handleDeposit = useCallback((amount: number) => {
    if (amount <= 0) {
      setError('Invalid amount.');
      return;
    }
    setBalance(prev => prev + amount);
    setLastTransaction({type: 'Deposit', amount});
    setMessage(`Successfully deposited $${amount}.`);
    setScreen(Screen.FINAL);
  }, []);

  return {
    screen,
    balance,
    loggedInEmail,
    isLoading,
    error,
    message,
    cardSlotStatus,
    lastTransaction,
    handlers: {
      login: handleLogin,
      insertCard: handleInsertCard,
      submitOtp: handleOtpSubmit,
      goToOperations,
      goToWithdraw,
      goToDeposit,
      goToCheckBalance,
      withdraw: handleWithdraw,
      deposit: handleDeposit,
      logout: handleLogout,
      cancel: handleCancel,
      resetError,
    },
  };
};
