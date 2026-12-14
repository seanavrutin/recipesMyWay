import { createTheme } from "@mui/material";

// One place for colours and type. Components refer to these by name
// ("primary.main", "background.default", "divider") rather than hex codes.
// Every text colour here is at least WCAG AA (4.5:1) on the backgrounds it sits on.
export const colors = {
    primary: "#1C6DB0", // blue: buttons, selected chips, links, the wordmark
    primaryDark: "#14558A",
    primaryLight: "#6AA6DA",
    secondary: "#0E7C86", // teal
    background: "#F2F8FD", // very light blue page
    paper: "#FFFFFF", // cards, sheets, menus, inputs
    subtle: "#E5F0FA", // ingredient and step rows
    text: "#1A2733",
    textSecondary: "#56677A",
    divider: "rgba(26, 39, 51, 0.12)",
};

const FONT_FAMILY = [
    "'Rubik Variable'",
    "Rubik",
    "system-ui",
    "-apple-system",
    "'Segoe UI'",
    "Arial",
    "sans-serif",
].join(",");

const theme = createTheme({
    direction: "rtl",
    palette: {
        primary: { main: colors.primary, dark: colors.primaryDark, light: colors.primaryLight, contrastText: "#FFFFFF" },
        secondary: { main: colors.secondary, contrastText: "#FFFFFF" },
        error: { main: "#B3261E" },
        background: { default: colors.background, paper: colors.paper, subtle: colors.subtle },
        text: { primary: colors.text, secondary: colors.textSecondary, disabled: "#9AA8B5" },
        divider: colors.divider,
    },
    shape: { borderRadius: 12 },
    typography: {
        fontFamily: FONT_FAMILY,
        fontWeightMedium: 500,
        h6: { fontWeight: 600 },
        subtitle1: { fontWeight: 600 },
        button: { fontWeight: 500, textTransform: "none" },
    },
    components: {
        MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: { root: { borderRadius: 10 } },
        },
        MuiFab: {
            styleOverrides: { root: { boxShadow: "0 6px 16px rgba(28, 109, 176, 0.35)" } },
        },
        MuiChip: {
            styleOverrides: { root: { fontWeight: 500 } },
        },
        MuiPaper: {
            styleOverrides: { rounded: { borderRadius: 14 } },
        },
        MuiMenu: {
            styleOverrides: { paper: { boxShadow: "0 8px 24px rgba(26, 39, 51, 0.14)" } },
        },
    },
});

export default theme;
