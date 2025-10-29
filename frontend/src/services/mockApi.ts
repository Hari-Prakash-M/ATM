
// This file now acts as a client to a real backend service.
// You need to run the Node.js server provided in the instructions for this to work.
const API_URL = 'http://localhost:3001';

const handleFetchError = (error: unknown): { success: boolean; message: string } => {
    console.error('Network error:', error);
    let errorMessage = 'A network error occurred. Please try again.';
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      errorMessage = 'Could not connect to the server. Is it running on http://localhost:3001?';
    }
    return { success: false, message: errorMessage };
}

export const sendOtp = async (email: string): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await fetch(`${API_URL}/send-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (!response.ok) {
        console.error('Failed to send OTP:', data.message);
        return { success: false, message: data.message || 'Could not send OTP.' };
    }

    return { success: true };
  } catch (error) {
    return handleFetchError(error);
  }
};

export const verifyOtp = async (email: string, otp: string): Promise<{ success: boolean; message: string }> => {
    try {
        const response = await fetch(`${API_URL}/verify-otp`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, otp }),
        });
        
        const data = await response.json();
        return {
            success: response.ok,
            message: data.message
        };

    } catch (error) {
        return handleFetchError(error);
    }
};
