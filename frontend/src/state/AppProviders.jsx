import React from "react";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import { TenantProvider, useTenant } from "./TenantContext.jsx";
import { AuthProvider } from "./AuthContext.jsx";

const ThemeContext = React.createContext();

export function useTheme() {
  return React.useContext(ThemeContext);
}

function ThemeBridge({ children }) {
  const { branding } = useTenant();
  const [mode, setMode] = React.useState("light");
  const primary = branding?.primaryColor || "#2563eb"; // Modern blue
  const secondary = branding?.secondaryColor || "#10b981"; // Emerald green

  const theme = React.useMemo(() => createTheme({
    palette: {
      mode,
      primary: { main: primary },
      secondary: { main: secondary },
      ...(mode === "dark" ? {
        background: { 
          default: "#0f172a", // Dark slate
          paper: "#1e293b"
        },
        text: {
          primary: "#f1f5f9",
          secondary: "#94a3b8"
        }
      } : {
        background: { 
          default: "#f8fafc", // Light gray-blue
          paper: "#ffffff"
        },
        text: {
          primary: "#1e293b", // Slate
          secondary: "#64748b"
        }
      })
    },
    shape: { borderRadius: 16 },
    typography: {
      fontFamily: ["Inter", "system-ui", "Segoe UI", "Roboto", "Arial"].join(","),
      h4: { fontWeight: 800 },
      h6: { fontWeight: 700 }
    },
    components: {
      MuiCard: { 
        styleOverrides: { 
          root: { 
            borderRadius: 20,
            boxShadow: mode === "dark" 
              ? "0 4px 6px -1px rgb(0 0 0 / 0.3), 0 2px 4px -2px rgb(0 0 0 / 0.3)"
              : "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)"
          } 
        } 
      },
      MuiButton: { 
        styleOverrides: { 
          root: { 
            borderRadius: 12, 
            textTransform: "none", 
            fontWeight: 600,
            boxShadow: "none",
            "&:hover": {
              boxShadow: mode === "dark" 
                ? "0 4px 12px rgb(0 0 0 / 0.4)"
                : "0 4px 12px rgb(0 0 0 / 0.15)"
            }
          },
          contained: {
            background: `linear-gradient(135deg, ${primary} 0%, ${primary}dd 100%)`,
            "&:hover": {
              background: `linear-gradient(135deg, ${primary}cc 0%, ${primary}aa 100%)`
            }
          }
        } 
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            boxShadow: mode === "dark" 
              ? "0 1px 3px 0 rgb(0 0 0 / 0.3), 0 1px 2px -1px rgb(0 0 0 / 0.3)"
              : "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)"
          }
        }
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            borderRight: mode === "dark" ? "1px solid #334155" : "1px solid #e2e8f0"
          }
        }
      }
    }
  }), [primary, secondary, mode]);

  // Expose setMode to children via context or something, but for now, we'll add a toggle later
  React.useEffect(() => {
    // Persist mode in localStorage
    const saved = localStorage.getItem("themeMode");
    if (saved) setMode(saved);
  }, []);

  const toggleMode = () => {
    const newMode = mode === "light" ? "dark" : "light";
    setMode(newMode);
    localStorage.setItem("themeMode", newMode);
  };

  return (
    <ThemeContext.Provider value={{ mode, toggleMode }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
}

export function AppProviders({ children }) {
  return (
    <TenantProvider>
      <ThemeBridge>
        <AuthProvider>
          {children}
        </AuthProvider>
      </ThemeBridge>
    </TenantProvider>
  );
}
