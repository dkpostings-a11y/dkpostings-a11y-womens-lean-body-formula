
import React from 'react';
import { LogoIcon } from './Icons';

export const Header: React.FC = () => {
  return (
    <header className="brand-gradient py-12 md:py-20 text-center">
      <div className="container mx-auto px-4">
        <div className="flex justify-center items-center gap-4 mb-4">
            <LogoIcon className="w-12 h-12 text-[#f05b56]" />
            <h1 className="text-4xl md:text-5xl font-extrabold text-[#3b3b3b]">
                NutriCraft
            </h1>
        </div>
        <p className="max-w-3xl mx-auto text-lg md:text-xl text-[#3b3b3b]/80">
          Craft Your Dream Body, One Bite At A Time.
          Feel Alive, Energized, And Unstoppable!
        </p>
      </div>
    </header>
  );
};
