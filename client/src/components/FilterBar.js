import React from "react";
import { Box, Chip } from "@mui/material";

// One horizontally scrolling row of category chips.
// No category selected means "all".
const FilterBar = ({ categories, selectedCategories, onCategoryChange }) => {
    const toggle = (category) => {
        onCategoryChange(
            selectedCategories.includes(category)
                ? selectedCategories.filter((c) => c !== category)
                : [...selectedCategories, category]
        );
    };

    const chipSx = { flexShrink: 0, fontSize: "0.9rem", height: 34, borderRadius: "17px" };

    return (
        <Box
            sx={{
                display: "flex",
                gap: 1,
                overflowX: "auto",
                py: 1,
                mx: -1,
                px: 1,
                scrollbarWidth: "none",
                "&::-webkit-scrollbar": { display: "none" },
                WebkitOverflowScrolling: "touch",
            }}
        >
            <Chip
                label="הכל"
                color="primary"
                variant={selectedCategories.length === 0 ? "filled" : "outlined"}
                onClick={() => onCategoryChange([])}
                sx={chipSx}
            />
            {categories.map((category) => {
                const selected = selectedCategories.includes(category);
                return (
                    <Chip
                        key={category}
                        label={category}
                        color="primary"
                        variant={selected ? "filled" : "outlined"}
                        onClick={() => toggle(category)}
                        sx={{ ...chipSx, bgcolor: selected ? undefined : "background.paper" }}
                    />
                );
            })}
        </Box>
    );
};

export default FilterBar;
