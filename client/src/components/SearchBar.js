import React from "react";
import { TextField, InputAdornment, IconButton } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";

const SearchBar = ({ searchValue, onSearchChange }) => {
    return (
        <TextField
            fullWidth
            size="small"
            placeholder="חיפוש מתכון או מרכיב"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            inputProps={{ "aria-label": "חיפוש מתכון", enterKeyHint: "search" }}
            sx={{
                "& .MuiOutlinedInput-root": {
                    borderRadius: "24px",
                    backgroundColor: "background.paper",
                    height: 44,
                },
            }}
            InputProps={{
                startAdornment: (
                    <InputAdornment position="start">
                        <SearchIcon sx={{ color: "text.secondary" }} />
                    </InputAdornment>
                ),
                endAdornment: searchValue ? (
                    <InputAdornment position="end">
                        <IconButton size="small" aria-label="נקה חיפוש" onClick={() => onSearchChange("")}>
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    </InputAdornment>
                ) : null,
            }}
        />
    );
};

export default SearchBar;
