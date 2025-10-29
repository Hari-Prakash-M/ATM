
import React from 'react';
import { CardSlotStatus } from '../types';
import { CardIcon } from './icons';

interface CardSlotProps {
  status: CardSlotStatus;
}

const Light: React.FC<{ color: string; glowing: boolean }> = ({ color, glowing }) => (
  <div className={`w-3 h-3 rounded-full ${color} ${glowing ? 'animate-pulse' : ''}`}></div>
);

export const CardSlot: React.FC<CardSlotProps> = ({ status }) => {
  const getStatusClasses = () => {
    switch (status) {
      case 'success':
        return { slot: 'border-green-400', light: 'bg-green-400' };
      case 'error':
        return { slot: 'border-red-400', light: 'bg-red-400' };
      case 'active':
        return { slot: 'border-cyan-400', light: 'bg-cyan-400' };
      case 'idle':
      default:
        return { slot: 'border-gray-500', light: 'bg-gray-500' };
    }
  };

  const { slot, light } = getStatusClasses();
  const isGlowing = status === 'active';

  return (
    <div className="w-full max-w-sm mx-auto p-4 bg-gray-800 rounded-lg shadow-lg flex flex-col items-center space-y-3">
      <div className="flex items-center space-x-4">
        <Light color={light} glowing={isGlowing} />
        <span className="text-gray-300 font-mono uppercase tracking-widest text-sm">Card Reader</span>
        <Light color={light} glowing={isGlowing} />
      </div>
      <div
        className={`w-full h-12 bg-gray-900 rounded-md flex items-center justify-center border-2 ${slot} transition-all duration-300`}
      >
        <div className="w-48 h-2 bg-gray-700 rounded-full flex items-center justify-end pr-2">
            <CardIcon className="h-8 w-8 text-gray-500" />
        </div>
      </div>
    </div>
  );
};
