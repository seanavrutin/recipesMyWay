import React, { useState, useRef } from "react";
import {
    Box,
    IconButton,
    TextField,
    Button,
    Typography,
    Drawer,
    Fab,
    LinearProgress,
    ButtonBase,
    Snackbar,
    alpha,
} from "@mui/material";
import MuiAlert from "@mui/material/Alert";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import TextFieldsIcon from "@mui/icons-material/TextFields";
import LinkIcon from "@mui/icons-material/Link";
import ImageIcon from "@mui/icons-material/Image";
import InstagramIcon from "@mui/icons-material/Instagram";
import { recipeAPI } from "../services/api";
import useBackClose from "../hooks/useBackClose";

const INPUT_METHODS = [
    { label: "טקסט", type: "text", icon: <TextFieldsIcon /> },
    { label: "קישור", type: "link", icon: <LinkIcon /> },
    { label: "תמונה", type: "image", icon: <ImageIcon /> },
    { label: "אינסטגרם", type: "instagram", icon: <InstagramIcon /> },
];

// Fill the input itself, not the outer FormControl, so the white matches the outline's rounded corners
const fieldSx = { "& .MuiOutlinedInput-root": { backgroundColor: "background.paper" } };

const AddRecipe = ({ user, onRecipeAdded }) => {
    const [open, setOpen] = useState(false);
    const [recipeText, setRecipeText] = useState("");
    const [loading, setLoading] = useState(false);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [errorId, setErrorId] = useState("");
    const [failed, setFailed] = useState(false);
    const [savedRecipeName, setSavedRecipeName] = useState("");
    const [imageFile, setImageFile] = useState(null);
    const [selectedInputMethod, setSelectedInputMethod] = useState("text");
    const [linkUrl, setLinkUrl] = useState("");
    const [linkInstagram, setLinkInstagram] = useState("");
    const fileInputRef = useRef(null);

    const resetState = () => {
        setRecipeText("");
        setSelectedInputMethod("text");
        setLinkUrl("");
        setLinkInstagram("");
        setImageFile(null);
        setLoading(false);
        setFailed(false);
        setErrorMessage("");
        setErrorId("");
    };

    const handleOpen = () => {
        resetState();
        setOpen(true);
    };

    const handleClose = () => {
        if (loading) return; // don't drop an in-flight request
        setOpen(false);
    };

    useBackClose(open, handleClose);

    const canSubmit =
        !loading &&
        ((selectedInputMethod === "text" && recipeText.trim()) ||
            (selectedInputMethod === "link" && linkUrl.trim()) ||
            (selectedInputMethod === "instagram" && linkInstagram.trim()) ||
            (selectedInputMethod === "image" && imageFile));

    const handleCreate = async () => {
        setLoading(true);
        setFailed(false);

        try {
            const formData = new FormData();
            formData.append("userName", user.email);
            if (recipeText) {
                formData.append("text", recipeText);
            }
            if (linkUrl && selectedInputMethod === "link") {
                formData.append("url", linkUrl);
            }
            if (linkInstagram && selectedInputMethod === "instagram") {
                formData.append("url", linkInstagram);
            }
            if (imageFile && selectedInputMethod === "image") {
                formData.append("image", imageFile);
            }

            const response = await recipeAPI.createRecipe(formData);

            onRecipeAdded(response);
            setSavedRecipeName(response.recipe?.title || "");
            setLoading(false);
            setSnackbarOpen(true);
            setOpen(false);
        } catch (error) {
            const data = error?.response?.data;
            setErrorMessage(data?.error || "");
            setErrorId(data?.errorId || error?.response?.headers?.["x-request-id"] || "");
            console.error("Failed to create recipe", {
                code: data?.code,
                errorId: data?.errorId,
                status: error?.response?.status,
                message: data?.error || error?.message,
            });
            setLoading(false);
            setFailed(true);
        }
    };

    const selectMethod = (type) => {
        setSelectedInputMethod(type);
        setFailed(false);
        if (type === "image" && !imageFile) {
            fileInputRef.current?.click();
        }
    };

    const extraTextField = (
        <TextField
            fullWidth
            multiline
            minRows={2}
            placeholder="טקסט נוסף (אופציונלי)"
            value={recipeText}
            onChange={(e) => setRecipeText(e.target.value)}
            disabled={loading}
            sx={fieldSx}
        />
    );

    return (
        <>
            <Snackbar open={snackbarOpen} autoHideDuration={3000} onClose={() => setSnackbarOpen(false)}>
                <MuiAlert onClose={() => setSnackbarOpen(false)} severity="success" sx={{ width: "100%" }}>
                    {savedRecipeName ? `המתכון "${savedRecipeName}" נשמר בהצלחה` : "המתכון נשמר בהצלחה"}
                </MuiAlert>
            </Snackbar>

            <Fab
                color="primary"
                aria-label="הוספת מתכון"
                onClick={handleOpen}
                sx={{
                    position: "fixed",
                    bottom: "calc(20px + env(safe-area-inset-bottom))",
                    // logical property: bottom-left in RTL, untouched by the RTL stylis plugin
                    insetInlineEnd: 20,
                    zIndex: 1100,
                }}
            >
                <AddIcon />
            </Fab>

            <Drawer
                anchor="bottom"
                open={open}
                onClose={handleClose}
                PaperProps={{
                    sx: {
                        borderTopLeftRadius: 16,
                        borderTopRightRadius: 16,
                        backgroundColor: "background.default",
                        maxHeight: "92dvh",
                        px: 2,
                        pt: 1,
                        pb: "calc(16px + env(safe-area-inset-bottom))",
                    },
                }}
            >
                {/* Grab handle */}
                <Box sx={{ width: 40, height: 4, borderRadius: 2, bgcolor: "divider", mx: "auto", mb: 1 }} />

                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                        מתכון חדש
                    </Typography>
                    <IconButton onClick={handleClose} aria-label="סגור" disabled={loading}>
                        <CloseIcon />
                    </IconButton>
                </Box>

                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 1, mb: 2 }}>
                    {INPUT_METHODS.map((option) => {
                        const selected = selectedInputMethod === option.type;
                        return (
                            <ButtonBase
                                key={option.type}
                                disabled={loading}
                                onClick={() => selectMethod(option.type)}
                                aria-pressed={selected}
                                sx={{
                                    flexDirection: "column",
                                    gap: 0.5,
                                    py: 1.25,
                                    borderRadius: "12px",
                                    border: "1px solid",
                                    borderColor: selected ? "primary.main" : "divider",
                                    backgroundColor: (theme) =>
                                        selected ? alpha(theme.palette.primary.main, 0.08) : theme.palette.background.paper,
                                    color: selected ? "primary.main" : "text.primary",
                                    fontSize: "0.8rem",
                                    transition: "background-color 0.15s, border-color 0.15s",
                                }}
                            >
                                {option.icon}
                                {option.label}
                            </ButtonBase>
                        );
                    })}
                </Box>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                />

                <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                    {selectedInputMethod === "text" && (
                        <TextField
                            fullWidth
                            multiline
                            minRows={5}
                            placeholder="הדביקו או הקלידו כאן את המתכון..."
                            value={recipeText}
                            onChange={(e) => setRecipeText(e.target.value)}
                            disabled={loading}
                            sx={fieldSx}
                        />
                    )}

                    {selectedInputMethod === "link" && (
                        <>
                            <TextField
                                fullWidth
                                placeholder="https://..."
                                type="url"
                                inputProps={{ dir: "ltr", inputMode: "url" }}
                                value={linkUrl}
                                onChange={(e) => setLinkUrl(e.target.value)}
                                disabled={loading}
                                sx={fieldSx}
                            />
                            {extraTextField}
                        </>
                    )}

                    {selectedInputMethod === "instagram" && (
                        <>
                            <TextField
                                fullWidth
                                placeholder="https://www.instagram.com/reel/..."
                                type="url"
                                inputProps={{ dir: "ltr", inputMode: "url" }}
                                value={linkInstagram}
                                onChange={(e) => setLinkInstagram(e.target.value)}
                                disabled={loading}
                                sx={fieldSx}
                            />
                            {extraTextField}
                        </>
                    )}

                    {selectedInputMethod === "image" && (
                        <>
                            <Button
                                variant="outlined"
                                startIcon={<ImageIcon />}
                                onClick={() => fileInputRef.current?.click()}
                                disabled={loading}
                                sx={{ justifyContent: "flex-start", bgcolor: "background.paper", py: 1.25, gap: 1 }}
                            >
                                <Typography noWrap sx={{ fontSize: "0.9rem" }}>
                                    {imageFile ? imageFile.name : "בחירת תמונה"}
                                </Typography>
                            </Button>
                            {imageFile && extraTextField}
                        </>
                    )}
                </Box>

                {loading && (
                    <Box sx={{ mt: 2 }}>
                        <LinearProgress sx={{ borderRadius: 2 }} />
                        <Typography variant="body2" sx={{ mt: 1, color: "text.secondary", textAlign: "center" }}>
                            מעבד את המתכון… זה יכול לקחת עד דקה
                        </Typography>
                    </Box>
                )}

                {failed && (
                    <MuiAlert severity="error" sx={{ mt: 2 }}>
                        {errorMessage || "תקלה בשמירת המתכון, נסה שוב"}
                        {errorId && (
                            <Typography variant="caption" component="div" sx={{ mt: 0.5, opacity: 0.8 }}>
                                {`קוד תקלה: ${errorId}`}
                            </Typography>
                        )}
                    </MuiAlert>
                )}

                <Box sx={{ display: "flex", gap: 1, mt: 2 }}>
                    <Button
                        variant="contained"
                        disableElevation
                        onClick={handleCreate}
                        disabled={!canSubmit}
                        sx={{ flex: 1, py: 1.25, borderRadius: "10px", fontSize: "1rem" }}
                    >
                        {loading ? "יוצר…" : "יצירת מתכון"}
                    </Button>
                    <Button onClick={handleClose} disabled={loading} sx={{ px: 3, borderRadius: "10px" }}>
                        ביטול
                    </Button>
                </Box>
            </Drawer>
        </>
    );
};

export default AddRecipe;
