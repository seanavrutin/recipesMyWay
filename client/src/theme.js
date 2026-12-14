import { createTheme } from "@mui/material";

// One place for colours and type. Components refer to these by name
// ("primary.main", "background.default", "divider") rather than hex codes.
// Every text colour here is at least WCAG AA (4.5:1) on the backgrounds it sits on.
export const colors = {
    primary: "#B04E27", // terracotta: buttons, selected chips, links, the wordmark
    primaryDark: "#8E3D1D",
    primaryLight: "#D9825C",
    secondary: "#5C6B35", // olive
    background: "#FAF6F0", // warm off-white page
    paper: "#FFFFFF", // cards, sheets, menus, inputs
    subtle: "#F3ECE2", // ingredient and step rows
    text: "#2B2420",
    textSecondary: "#6B6057",
    divider: "rgba(43, 36, 32, 0.12)",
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
        text: { primary: colors.text, secondary: colors.textSecondary, disabled: "#A39A91" },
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
            styleOverrides: { root: { boxShadow: "0 6px 16px rgba(176, 78, 39, 0.35)" } },
        },
        MuiChip: {
            styleOverrides: { root: { fontWeight: 500 } },
        },
        MuiPaper: {
            styleOverrides: { rounded: { borderRadius: 14 } },
        },
        MuiMenu: {
            styleOverrides: { paper: { boxShadow: "0 8px 24px rgba(43, 36, 32, 0.14)" } },
        },
    },
});

export default theme;
