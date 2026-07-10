import { createTheme } from "@mui/material/styles";

export const appTheme = createTheme({
  cssVariables: true,
  palette: {
    primary: {
      main: "#0f4c5c",
      light: "#2d7080",
      dark: "#0a2f3a",
      contrastText: "#f9f7f2",
    },
    secondary: {
      main: "#cf8b2d",
      light: "#e5b86f",
      dark: "#9b641d",
      contrastText: "#1d1608",
    },
    background: {
      default: "#f6f3eb",
      paper: "rgba(255, 255, 255, 0.78)",
    },
    text: {
      primary: "#102a33",
      secondary: "#4d626b",
    },
    divider: "rgba(16, 42, 51, 0.1)",
  },
  shape: {
    borderRadius: 18,
  },
  typography: {
    fontFamily: "var(--font-body)",
    h1: {
      fontFamily: "var(--font-display)",
      fontSize: "clamp(2.8rem, 7vw, 4.8rem)",
      lineHeight: 0.98,
      letterSpacing: "-0.05em",
    },
    h3: {
      fontFamily: "var(--font-display)",
      fontSize: "clamp(1.75rem, 4vw, 2.4rem)",
      lineHeight: 1.05,
      letterSpacing: "-0.04em",
    },
    h4: {
      fontFamily: "var(--font-display)",
      lineHeight: 1.08,
      letterSpacing: "-0.03em",
    },
    h5: {
      fontFamily: "var(--font-display)",
      lineHeight: 1.12,
      letterSpacing: "-0.02em",
    },
    h6: {
      fontFamily: "var(--font-display)",
      lineHeight: 1.15,
      letterSpacing: "-0.02em",
    },
    button: {
      textTransform: "none",
      fontWeight: 700,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          minHeight: 46,
          borderRadius: 14,
          paddingInline: 18,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backdropFilter: "blur(14px)",
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
  },
});
