
import React from 'react';

interface KeypadProps {
  onKeyPress: (key: string) => void;
  onBackspace: () => void;
  onClear: () => void;
}

const KeypadButton: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({ onClick, children }) => (
  <button
    onClick={onClick}
    className="h-16 bg-gray-600 hover:bg-gray-500 text-white font-bold text-2xl rounded-lg shadow-md transition-transform transform active:scale-95"
  >
    {children}
  </button>
);

export const Keypad: React.FC<KeypadProps> = ({ onKeyPress, onBackspace, onClear }) => {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div className="grid grid-cols-3 gap-3 w-full max-w-xs mx-auto">
      {keys.map((key) => (
        <KeypadButton key={key} onClick={() => onKeyPress(key)}>
          {key}
        </KeypadButton>
      ))}
      <KeypadButton onClick={onClear}>C</KeypadButton>
      <KeypadButton onClick={() => onKeyPress('0')}>0</KeypadButton>
      <KeypadButton onClick={onBackspace}>{'<-'}</KeypadButton>
    </div>
  );
};
