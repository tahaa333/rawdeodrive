'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeMode = 'dark' | 'light';
export type ThemeColor = 'gold' | 'pink' | 'red';
export type ThemeFont = 'default' | 'outfit' | 'lora';
export type ThemeFontSize = 'normal' | 'large' | 'xlarge';

interface ThemeContextType {
  mode: ThemeMode;
  colorTheme: ThemeColor;
  fontFamily: ThemeFont;
  fontSize: ThemeFontSize;
  setMode: (mode: ThemeMode) => void;
  setColorTheme: (color: ThemeColor) => void;
  setFontFamily: (font: ThemeFont) => void;
  setFontSize: (size: ThemeFontSize) => void;
  toggleMode: () => void;
  resetToDefaults: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEYS = {
  MODE: 'rawdeodrive_theme_mode',
  COLOR: 'rawdeodrive_theme_color',
  FONT: 'rawdeodrive_theme_font',
  FONT_SIZE: 'rawdeodrive_font_size',
};

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('dark');
  const [colorTheme, setColorThemeState] = useState<ThemeColor>('gold');
  const [fontFamily, setFontFamilyState] = useState<ThemeFont>('default');
  const [fontSize, setFontSizeState] = useState<ThemeFontSize>('normal');
  const [isMounted, setIsMounted] = useState(false);

  // Initialize from localStorage on mount
  useEffect(() => {
    try {
      const savedMode = localStorage.getItem(STORAGE_KEYS.MODE) as ThemeMode;
      const savedColor = localStorage.getItem(STORAGE_KEYS.COLOR) as ThemeColor;
      const savedFont = localStorage.getItem(STORAGE_KEYS.FONT) as ThemeFont;
      const savedFontSize = localStorage.getItem(STORAGE_KEYS.FONT_SIZE) as ThemeFontSize;

      if (savedMode && (savedMode === 'dark' || savedMode === 'light')) {
        setModeState(savedMode);
      }
      if (savedColor && (savedColor === 'gold' || savedColor === 'pink' || savedColor === 'red')) {
        setColorThemeState(savedColor);
      }
      if (savedFont && (savedFont === 'default' || savedFont === 'outfit' || savedFont === 'lora')) {
        setFontFamilyState(savedFont);
      }
      if (savedFontSize && (savedFontSize === 'normal' || savedFontSize === 'large' || savedFontSize === 'xlarge')) {
        setFontSizeState(savedFontSize);
      }
    } catch (e) {
      console.warn('Could not read theme settings from localStorage:', e);
    }
    setIsMounted(true);
  }, []);

  // Synchronize document attributes & classes whenever state changes
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;

    // Apply Mode
    root.setAttribute('data-mode', mode);
    if (mode === 'light') {
      root.classList.add('light-mode');
      root.classList.remove('dark-mode');
    } else {
      root.classList.add('dark-mode');
      root.classList.remove('light-mode');
    }

    // Apply Color
    root.setAttribute('data-color', colorTheme);

    // Apply Font
    root.setAttribute('data-font', fontFamily);

    // Apply Font Scale
    root.setAttribute('data-font-size', fontSize);

    // Persist
    try {
      localStorage.setItem(STORAGE_KEYS.MODE, mode);
      localStorage.setItem(STORAGE_KEYS.COLOR, colorTheme);
      localStorage.setItem(STORAGE_KEYS.FONT, fontFamily);
      localStorage.setItem(STORAGE_KEYS.FONT_SIZE, fontSize);
    } catch (e) {
      // Ignore storage errors
    }
  }, [mode, colorTheme, fontFamily, fontSize]);

  const setMode = (newMode: ThemeMode) => setModeState(newMode);
  const setColorTheme = (newColor: ThemeColor) => setColorThemeState(newColor);
  const setFontFamily = (newFont: ThemeFont) => setFontFamilyState(newFont);
  const setFontSize = (newSize: ThemeFontSize) => setFontSizeState(newSize);

  const toggleMode = () => {
    setModeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const resetToDefaults = () => {
    setModeState('dark');
    setColorThemeState('gold');
    setFontFamilyState('default');
    setFontSizeState('normal');
  };

  return (
    <ThemeContext.Provider
      value={{
        mode,
        colorTheme,
        fontFamily,
        fontSize,
        setMode,
        setColorTheme,
        setFontFamily,
        setFontSize,
        toggleMode,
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
