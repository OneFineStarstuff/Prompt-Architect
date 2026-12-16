import React, { createContext, useContext, useState, useEffect } from 'react';

export type Theme = 'sentinel' | 'midnight' | 'cyberpunk' | 'light';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = localStorage.getItem('omni_theme') as Theme;
    return saved && ['sentinel', 'midnight', 'cyberpunk', 'light'].includes(saved) ? saved : 'sentinel';
  });

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem('omni_theme', newTheme);
  };

  const toggleTheme = () => {
    const themeCycle: Theme[] = ['sentinel', 'midnight', 'cyberpunk', 'light'];
    const nextIdx = (themeCycle.indexOf(theme) + 1) % themeCycle.length;
    setTheme(themeCycle[nextIdx]);
  };

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-sentinel', 'theme-midnight', 'theme-cyberpunk', 'theme-light', 'light', 'dark');
    
    if (theme === 'light') {
      root.classList.add('light', 'theme-light');
    } else {
      root.classList.add('dark', `theme-${theme}`);
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    return {
      theme: 'sentinel' as Theme,
      setTheme: () => {},
      toggleTheme: () => {},
    };
  }
  return context;
};
