import { createTheme } from "@mui/material";

// One place for colours and type. Components refer to these by name
// ("primary.main", "background.default", "divider") rather than hex codes.
// Every text colour here is at least WCAG AA (4.5:1) on the backgrounds it sits on.
export const colors = {
    primary: "#1565A8", // blue for text on light backgrounds: links, outlined chip text, text buttons
    primaryDark: "#0E4A7A",
    primaryLight: "#7FB8EA", // outlines: unselected chips, step-number circles
    // Filled controls (contained buttons, selected chips, the + button) use a light fill with
    // dark-blue text instead of white text on a dark blue.
    tonal: "#CFE6FB",
    tonalHover: "#BCDCF8",
    onTonal: "#0E4A7A",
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
        primary: {
            main: colors.primary,
            dark: colors.primaryDark,
            light: colors.primaryLight,
            contrastText: "#FFFFFF",
            tonal: colors.tonal,
            tonalHover: colors.tonalHover,
            onTonal: colors.onTonal,
        },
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
            styleOverrides: {
                root: ({ ownerState }) => ({
                    borderRadius: 10,
                    ...(ownerState.variant === "contained" &&
                        ownerState.color === "primary" && {
                            backgroundColor: colors.tonal,
                            color: colors.onTonal,
                            "&:hover": { backgroundColor: colors.tonalHover },
                        }),
                }),
            },
        },
        MuiFab: {
            styleOverrides: {
                root: ({ ownerState }) => ({
                    boxShadow: "0 4px 12px rgba(21, 101, 168, 0.22)",
                    ...(ownerState.color === "primary" && {
                        backgroundColor: colors.tonal,
                        color: colors.onTonal,
                        "&:hover": { backgroundColor: colors.tonalHover },
                    }),
                }),
            },
        },
        MuiChip: {
            styleOverrides: {
                root: ({ ownerState }) => ({
                    fontWeight: 500,
                    // "&&" outranks MUI's own clickable/hover colour rules
                    ...(ownerState.color === "primary" &&
                        ownerState.variant === "filled" && {
                            "&&": { backgroundColor: colors.tonal, color: colors.onTonal },
                            "&&:hover": { backgroundColor: colors.tonalHover },
                        }),
                    ...(ownerState.color === "primary" &&
                        ownerState.variant === "outlined" && { borderColor: colors.primaryLight }),
                }),
            },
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
