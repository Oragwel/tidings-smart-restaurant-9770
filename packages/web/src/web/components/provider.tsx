import { ThemeProvider } from "./ThemeContext";

interface ProviderProps {
  children: React.ReactNode;
}

export function Provider({ children }: ProviderProps) {
  return (
    <ThemeProvider>
      {children}
    </ThemeProvider>
  );
}
