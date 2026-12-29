import React, { createContext, useContext, useEffect } from 'react';

const ThemeContext = createContext({ theme: 'light', isDark: false });

export const ThemeProvider = ({ children }) => {
  useEffect(() => {
    // Always enforce light mode and clear any legacy dark-mode preference
    document.documentElement.setAttribute('data-theme', 'light');
    try {
      localStorage.removeItem('hostel_theme');
    } catch {
      // ignore storage errors
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ theme: 'light', isDark: false }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
export default ThemeContext;
