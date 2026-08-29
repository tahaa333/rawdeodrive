'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeMode = 'dark' | 'light';
export type ThemeFont = 'default' | 'outfit' | 'lora' | 'playfair' | 'montserrat' | 'syne';
export type ThemeFontSize = 'small' | 'normal' | 'large' | 'xlarge';

interface ThemeContextType {
  mode: ThemeMode;
  fontFamily: ThemeFont;
  fontSize: ThemeFontSize;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
  setFontFamily: (font: ThemeFont) => void;
  setFontSize: (size: ThemeFontSize) => void;
  resetToDefaults: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEYS = {
  MODE: 'rawdeodrive_theme_mode',
  FONT: 'rawdeodrive_theme_font',
  FONT_SIZE: 'rawdeodrive_font_size',
};

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('dark');
  const [fontFamily, setFontFamilyState] = useState<ThemeFont>('default');
  const [fontSize, setFontSizeState] = useState<ThemeFontSize>('normal');

  // Initialize from localStorage on mount (default to dark)
  useEffect(() => {
    try {
      const savedMode = localStorage.getItem(STORAGE_KEYS.MODE) as ThemeMode;
      if (savedMode === 'light' || savedMode === 'dark') {
        setModeState(savedMode);
      } else {
        setModeState('dark');
      }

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
      console.warn('Could not read theme settings from localStorage:', e);
    }
  }, []);

  // Synchronize document attributes and classes whenever state changes
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;

    // Apply Mode Class and Data Attribute
    root.classList.remove('dark', 'light');
    root.classList.add(mode);
    root.setAttribute('data-theme', mode);

    // Apply Font
    root.setAttribute('data-font', fontFamily);

    // Apply Font Scale
    root.setAttribute('data-font-size', fontSize);

    // Persist
    try {
      localStorage.setItem(STORAGE_KEYS.MODE, mode);
      localStorage.setItem(STORAGE_KEYS.FONT, fontFamily);
      localStorage.setItem(STORAGE_KEYS.FONT_SIZE, fontSize);
    } catch (e) {
      // Ignore storage errors
    }
  }, [mode, fontFamily, fontSize]);

  const setMode = (newMode: ThemeMode) => setModeState(newMode);
  const toggleMode = () => setModeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  const setFontFamily = (newFont: ThemeFont) => setFontFamilyState(newFont);
  const setFontSize = (newSize: ThemeFontSize) => setFontSizeState(newSize);

  const resetToDefaults = () => {
    setModeState('dark');
    setFontFamilyState('default');
    setFontSizeState('normal');
  };

  return (
    <ThemeContext.Provider
      value={{
        mode,
        fontFamily,
        fontSize,
        setMode,
        toggleMode,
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
