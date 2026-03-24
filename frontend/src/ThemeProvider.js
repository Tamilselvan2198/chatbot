import React from "react";
import {
  ThemeProvider as MUIThemeProvider,
  createTheme,
} from "@mui/material/styles";
import { StylesProvider } from "@mui/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#25D366",
    },
    background: {
      default: "#f5f5f5",
    },
  },
});

const ThemeProvider = ({ children }) => {
  return (
    <StylesProvider injectFirst>
      <MUIThemeProvider theme={theme}>{children}</MUIThemeProvider>
    </StylesProvider>
  );
};

export default ThemeProvider;
