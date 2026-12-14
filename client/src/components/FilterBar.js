import React, { useLayoutEffect, useRef, useState } from "react";
import { Box, Button, Chip } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";

const CHIP_HEIGHT = 34;

// Category chips wrapped onto lines. Collapsed shows the first line only,
// with a toggle to expand all categories. No category selected means "all".
const FilterBar = ({ categories, selectedCategories, onCategoryChange }) => {
    const [expanded, setExpanded] = useState(false);
    const [hidden, setHidden] = useState([]); // categories that wrap past the first line
    const listRef = useRef(null);

    // Count chips that wrap past the first line (hidden while collapsed)
    useLayoutEffect(() => {
        const list = listRef.current;
        if (!list) return;
        const measure = () => {
            const chips = Array.from(list.children);
            if (chips.length === 0) return setHidden([]);
            const firstTop = chips[0].offsetTop;
            const next = chips.filter((c) => c.offsetTop > firstTop).map((c) => c.dataset.category);
            setHidden((prev) => (prev.join("\n") === next.join("\n") ? prev : next));
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(list);
        return () => observer.disconnect();
    }, [categories]);

    const toggle = (category) => {
        onCategoryChange(
            selectedCategories.includes(category)
                ? selectedCategories.filter((c) => c !== category)
                : [...selectedCategories, category]
        );
    };

    const hiddenSelected = hidden.filter((c) => selectedCategories.includes(c)).length;

    const chipSx = { fontSize: "0.9rem", height: CHIP_HEIGHT, borderRadius: `${CHIP_HEIGHT / 2}px` };

    return (
        <Box sx={{ py: 1 }}>
            <Box
                id="category-filter"
                ref={listRef}
                sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 1,
                    overflow: "hidden",
                    maxHeight: expanded ? "none" : `${CHIP_HEIGHT}px`,
                }}
            >
                <Chip
                    label="הכל"
                    color="primary"
                    variant={selectedCategories.length === 0 ? "filled" : "outlined"}
                    onClick={() => onCategoryChange([])}
                    sx={chipSx}
                    data-category="הכל"
                />
                {categories.map((category) => {
                    const selected = selectedCategories.includes(category);
                    return (
                        <Chip
                            key={category}
                            data-category={category}
                            label={category}
                            color="primary"
                            variant={selected ? "filled" : "outlined"}
                            onClick={() => toggle(category)}
                            sx={{ ...chipSx, bgcolor: selected ? undefined : "background.paper" }}
                        />
                    );
                })}
            </Box>

            {hidden.length > 0 && (
                // Full-width row so it's easy to hit anywhere, not just on the text
                <Button
                    fullWidth
                    onClick={() => setExpanded((e) => !e)}
                    aria-expanded={expanded}
                    aria-controls="category-filter"
                    endIcon={expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                    sx={{
                        mt: 1,
                        minHeight: 40,
                        borderRadius: "10px",
                        bgcolor: "background.subtle",
                        color: !expanded && hiddenSelected ? "primary.main" : "text.secondary",
                        "@media (hover: hover)": { "&:hover": { bgcolor: "primary.tonal" } },
                    }}
                >
                    {expanded
                        ? "פחות קטגוריות"
                        : `עוד ${hidden.length} קטגוריות${hiddenSelected ? ` (${hiddenSelected} נבחרו)` : ""}`}
                </Button>
            )}
        </Box>
    );
};

export default FilterBar;
