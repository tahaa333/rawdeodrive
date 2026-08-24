'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeFont = 'default' | 'outfit' | 'lora' | 'playfair' | 'montserrat' | 'syne';
export type ThemeFontSize = 'small' | 'normal' | 'large' | 'xlarge';

interface ThemeContextType {
  fontFamily: ThemeFont;
  fontSize: ThemeFontSize;
  setFontFamily: (font: ThemeFont) => void;
  setFontSize: (size: ThemeFontSize) => void;
  resetToDefaults: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEYS = {
  FONT: 'rawdeodrive_theme_font',
  FONT_SIZE: 'rawdeodrive_font_size',
};

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [fontFamily, setFontFamilyState] = useState<ThemeFont>('default');
  const [fontSize, setFontSizeState] = useState<ThemeFontSize>('normal');

  // Initialize from localStorage on mount
  useEffect(() => {
    try {
      const savedFont = localStorage.getItem(STORAGE_KEYS.FONT) as ThemeFont;
      const savedFontSize = localStorage.getItem(STORAGE_KEYS.FONT_SIZE) as ThemeFontSize;

      const validFonts: ThemeFont[] = ['default', 'outfit', 'lora', 'playfair', 'montserrat', 'syne'];
      if (savedFont && validFonts.includes(savedFont)) {
        setFontFamilyState(savedFont);
      }
      const validSizes: ThemeFontSize[] = ['small', 'normal', 'large', 'xlarge'];
      if (savedFontSize && validSizes.includes(savedFontSize)) {
        setFontSizeState(savedFontSize);
      }
    } catch (e) {
      console.warn('Could not read font settings from localStorage:', e);
    }
  }, []);

  // Synchronize document attributes whenever state changes
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;

    // Apply Font
    root.setAttribute('data-font', fontFamily);

    // Apply Font Scale
    root.setAttribute('data-font-size', fontSize);

    // Persist
    try {
      localStorage.setItem(STORAGE_KEYS.FONT, fontFamily);
      localStorage.setItem(STORAGE_KEYS.FONT_SIZE, fontSize);
    } catch (e) {
      // Ignore storage errors
    }
  }, [fontFamily, fontSize]);

  const setFontFamily = (newFont: ThemeFont) => setFontFamilyState(newFont);
  const setFontSize = (newSize: ThemeFontSize) => setFontSizeState(newSize);

  const resetToDefaults = () => {
    setFontFamilyState('default');
    setFontSizeState('normal');
  };

  return (
    <ThemeContext.Provider
      value={{
        fontFamily,
        fontSize,
        setFontFamily,
        setFontSize,
        resetToDefaults,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
