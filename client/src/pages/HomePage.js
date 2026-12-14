import React, { useEffect, useMemo, useState, useRef } from "react";
import { userAPI, recipeAPI } from "../services/api";
import { jwtDecode } from "jwt-decode";
import RecipeCard from "../components/RecipeCard";
import SearchBar from "../components/SearchBar";
import FilterBar from "../components/FilterBar";
import { Box, Typography, CircularProgress, Button, Snackbar, Dialog, DialogActions, DialogTitle } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import SearchOffIcon from "@mui/icons-material/SearchOff";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import MuiAlert from "@mui/material/Alert";
import Login from "../components/Login";
import UserMenu from "../components/UserMenu";
import AddRecipe from "../components/AddRecipe";
import useBackClose from "../hooks/useBackClose";

// App title in its own display font (Rubik Vinyl); the rest of the UI uses Rubik
const Wordmark = ({ size = "2.2rem" }) => (
    <Typography
        component="h1"
        sx={{ fontFamily: "'Rubik Vinyl', cursive", fontSize: size, fontWeight: 400, lineHeight: 1.2, m: 0, color: "text.primary" }}
    >
        מתכונים
    </Typography>
);

const categoriesOf = (recipeDocs) => [...new Set(recipeDocs.flatMap((item) => item.recipe.categories || []))];

// Normalise text for search so that invisible and variant characters don't break matches:
// - drops direction marks / zero-width characters (common in text pasted from the web or AI output)
// - drops Hebrew vowel points (niqqud) and cantillation
// - unifies apostrophes/geresh and quotes/gershayim (iOS "smart" punctuation included)
// - folds final letters (ך ם ן ף ץ) so "עוף" also finds "עופות"
const FINALS = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };
const normalizeForSearch = (text) =>
    text
        .normalize("NFC")
        .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF\u00AD]/g, "")
        .replace(/[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]/g, "")
        .replace(/[\u05F3\u2018\u2019\u201B\u0060\u00B4]/g, "'")
        .replace(/[\u05F4\u201C\u201D\u201F]/g, '"')
        .replace(/[ךםןףץ]/g, (c) => FINALS[c])
        .replace(/\s+/g, " ")
        .toLowerCase();

const matchesSearch = (recipe, query) => {
    if (!query) return true;
    const q = normalizeForSearch(query).trim();
    if (!q) return true;
    const has = (text) => typeof text === "string" && normalizeForSearch(text).includes(q);
    return (
        has(recipe.title) ||
        (recipe.ingredients || []).some(has) ||
        (recipe.instructions || []).some(has)
    );
};

const HomePage = () => {
    const [recipes, setRecipes] = useState([]);
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [searchValue, setSearchValue] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [user, setUser] = useState(null); // Decoded user from localStorage
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);
    const [sortType, setSortType] = useState("alphabet"); // "alphabet" or "category"
    const [sortDirection, setSortDirection] = useState("asc"); // "asc" or "desc"

    const [dialogOpen, setDialogOpen] = useState(false);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState("");
    const [snackbarSeverity, setSnackbarSeverity] = useState("success");
    const [deleteTargetId, setDeleteTargetId] = useState(null);
    const [fullscreenMode, setFullscreenMode] = useState(true);
    const [fullscreenRecipe, setFullscreenRecipe] = useState(null);

    const fetchCalled = useRef(false);

    const categories = useMemo(() => categoriesOf(recipes), [recipes]);

    const filteredRecipes = useMemo(() => {
        const query = searchValue.trim();
        return recipes.filter(
            (doc) =>
                matchesSearch(doc.recipe, query) &&
                (selectedCategories.length === 0 ||
                    selectedCategories.some((cat) => (doc.recipe.categories || []).includes(cat)))
        );
    }, [recipes, searchValue, selectedCategories]);

    const sortedRecipes = useMemo(
        () =>
            [...filteredRecipes].sort((a, b) =>
                sortDirection === "asc"
                    ? a.recipe.title.localeCompare(b.recipe.title, "he")
                    : b.recipe.title.localeCompare(a.recipe.title, "he")
            ),
        [filteredRecipes, sortDirection]
    );

    const showSnackbar = (message, severity) => {
        setSnackbarMessage(message);
        setSnackbarSeverity(severity);
        setSnackbarOpen(true);
    };

    const updateFullscreenMode = (value) => {
        setFullscreenMode(value);
        const data = JSON.parse(localStorage.getItem("recipesMyWay")) || {};
        data.fullscreenMode = value;
        localStorage.setItem("recipesMyWay", JSON.stringify(data));
    };

    useEffect(() => {
        const data = JSON.parse(localStorage.getItem("recipesMyWay"));

        if (data?.fullscreenMode !== undefined) {
            setFullscreenMode(data.fullscreenMode);
        }

        if (data?.token) {
            try {
                const decoded = jwtDecode(data.token);
                if (decoded.email_verified) {
                    fetchUser(decoded).finally(() => setIsCheckingAuth(false));
                } else {
                    console.warn("Email not verified");
                    localStorage.removeItem("recipesMyWay");
                    setIsCheckingAuth(false);
                }
            } catch (error) {
                console.error("Failed to decode token:", error);
                localStorage.removeItem("recipesMyWay");
                setIsCheckingAuth(false);
            }
        } else {
            setIsCheckingAuth(false);
        }
    }, []);

    useEffect(() => {
        if (user && !fetchCalled.current) {
            fetchCalled.current = true;
            fetchRecipes(user.email);
        }
    }, [user]);

    // Lock page scroll while the full-screen recipe is open
    useEffect(() => {
        if (!fullscreenRecipe) return undefined;
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previous;
        };
    }, [fullscreenRecipe]);

    const fetchRecipes = async (email) => {
        try {
            setLoading(true);
            setError(null);

            const fetchedRecipeDocs = await recipeAPI.getRecipes(email, (updatedRecipes) => {
                // Background update callback - only called if data actually changed.
                // Filters are derived state, so they apply to the new data automatically.
                setRecipes(updatedRecipes);
                showSnackbar("המתכונים עודכנו", "info");
            });

            setRecipes(fetchedRecipeDocs);
        } catch (error) {
            setError("לא ניתן להתחבר לשרת. נסה שוב מאוחר יותר.");
            setRecipes([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchUser = async (decoded) => {
        try {
            const userResponse = await userAPI.getUser(decoded.email);
            decoded.hebName = userResponse.given_name + " " + userResponse.family_name;
            decoded.familyMembers = userResponse.familyMembers;
            setUser(decoded);

            const localData = JSON.parse(localStorage.getItem("recipesMyWay"));
            localData.name = userResponse.name;
            localData.familyMembers = userResponse.familyMembers;
            localStorage.setItem("recipesMyWay", JSON.stringify(localData));
        } catch (error) {
            console.error("Error fetching user data", error);
        }
    };

    const handleNewRecipe = (recipeDoc) => {
        setRecipes((prev) => [recipeDoc, ...prev]);
        // Clear filters so the new recipe is visible
        setSelectedCategories([]);
        setSearchValue("");
    };

    const handleRecipeUpdate = (updatedRecipe) => {
        setRecipes((prev) => prev.map((r) => (r.id === updatedRecipe.id ? updatedRecipe : r)));
    };

    const handleDeleteClick = (id) => {
        setDeleteTargetId(id);
        setDialogOpen(true);
    };

    const handleConfirmDelete = async () => {
        setDialogOpen(false);

        try {
            await recipeAPI.deleteRecipe(deleteTargetId);
            setRecipes((prev) => prev.filter((r) => r.id !== deleteTargetId));
            setSelectedCategories((prev) =>
                prev.filter((cat) =>
                    recipes.some((r) => r.id !== deleteTargetId && (r.recipe.categories || []).includes(cat))
                )
            );
            showSnackbar("המתכון נמחק בהצלחה.", "success");

            if (fullscreenRecipe && fullscreenRecipe.id === deleteTargetId) {
                handleCloseFullscreen();
            }
        } catch (err) {
            console.error("Delete error:", err);
            showSnackbar("אירעה שגיאה בעת מחיקת המתכון.", "error");
        }
    };

    const handleOpenFullscreen = (recipe) => {
        if (fullscreenMode) {
            setFullscreenRecipe(recipe);
        }
    };

    // Close instantly: the system back gesture already animates on its own,
    // and a slide-out on top of it looked like a second, leftover close.
    const handleCloseFullscreen = () => setFullscreenRecipe(null);

    const handleSortAlphabet = () => {
        if (sortType === "alphabet") {
            setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
        } else {
            setSortType("alphabet");
        }
    };

    useBackClose(Boolean(fullscreenRecipe), handleCloseFullscreen);
    useBackClose(dialogOpen, () => setDialogOpen(false));

    // In the by-category view the group heading already names the category, so rows skip it
    const renderCard = (recipe, hideCategories = false) => (
        <RecipeCard
            key={recipe.id}
            recipeDoc={recipe}
            user={user}
            onUpdate={handleRecipeUpdate}
            onDelete={handleDeleteClick}
            isFullscreen={false}
            onCloseFullscreen={handleCloseFullscreen}
            fullscreenMode={fullscreenMode}
            onOpenFullscreen={handleOpenFullscreen}
            hideCategories={hideCategories}
        />
    );

    if (isCheckingAuth) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
                <CircularProgress />
            </Box>
        );
    }

    if (!user) {
        return (
            <Box sx={{ padding: "16px", textAlign: "center" }}>
                <Box sx={{ mt: 4, mb: 2 }}>
                    <Wordmark size="2.5rem" />
                </Box>
                <Typography variant="h6" sx={{ marginBottom: "16px", fontWeight: 400 }}>
                    כדי לראות את המתכונים שלך תתחבר לחשבון:
                </Typography>
                <Login />
            </Box>
        );
    }

    const hasRecipes = !loading && !error && recipes.length > 0;

    return (
        <Box sx={{ px: 1, pb: "calc(96px + env(safe-area-inset-bottom))" }}>
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
                <DialogTitle sx={{ pb: 1 }}>למחוק את המתכון?</DialogTitle>
                <DialogActions sx={{ px: 2, pb: 2 }}>
                    <Button onClick={() => setDialogOpen(false)}>ביטול</Button>
                    <Button onClick={handleConfirmDelete} color="error" variant="contained" disableElevation>
                        מחק
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar open={snackbarOpen} autoHideDuration={3000} onClose={() => setSnackbarOpen(false)}>
                <MuiAlert onClose={() => setSnackbarOpen(false)} severity={snackbarSeverity} sx={{ width: "100%" }}>
                    {snackbarMessage}
                </MuiAlert>
            </Snackbar>

            {/* Sticky header: title row and search */}
            <Box
                sx={{
                    position: "sticky",
                    top: 0,
                    zIndex: 10,
                    bgcolor: "background.default",
                    mx: -1,
                    px: 1,
                    pt: "env(safe-area-inset-top)",
                }}
            >
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", py: 0.5 }}>
                    <UserMenu
                        user={user}
                        setUser={setUser}
                        fullscreenMode={fullscreenMode}
                        setFullscreenMode={updateFullscreenMode}
                    />
                    <Wordmark />
                    {/* Spacer that balances the avatar so the title stays centred */}
                    <Box sx={{ width: 52 }} />
                </Box>

                {hasRecipes && (
                    <Box sx={{ pb: 1 }}>
                        <SearchBar searchValue={searchValue} onSearchChange={setSearchValue} />
                    </Box>
                )}
            </Box>

            {/* All categories, wrapped; scrolls away with the list so it doesn't cover it */}
            {hasRecipes && (
                <Box sx={{ borderBottom: 1, borderColor: "divider", mx: -1, px: 1 }}>
                    <FilterBar
                        categories={categories}
                        selectedCategories={selectedCategories}
                        onCategoryChange={setSelectedCategories}
                    />
                </Box>
            )}

            {hasRecipes && filteredRecipes.length > 0 && (
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", my: 1 }}>
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {filteredRecipes.length === 1 ? "מתכון אחד" : `${filteredRecipes.length} מתכונים`}
                    </Typography>
                    <Box sx={{ display: "flex", gap: 0.5 }}>
                        <Button
                            size="small"
                            variant={sortType === "alphabet" ? "outlined" : "text"}
                            onClick={handleSortAlphabet}
                            sx={{ minWidth: "fit-content", borderRadius: "16px", px: 1.5 }}
                        >
                            א-ב {sortType === "alphabet" && (sortDirection === "asc" ? "↓" : "↑")}
                        </Button>
                        <Button
                            size="small"
                            variant={sortType === "category" ? "outlined" : "text"}
                            onClick={() => setSortType("category")}
                            sx={{ minWidth: "fit-content", borderRadius: "16px", px: 1.5 }}
                        >
                            לפי קטגוריה
                        </Button>
                    </Box>
                </Box>
            )}

            {loading && (
                <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "50vh" }}>
                    <CircularProgress />
                </Box>
            )}

            {!loading && error && (
                <Box sx={{ textAlign: "center", marginTop: "32px" }}>
                    <ErrorOutlineIcon sx={{ fontSize: "40px", color: "error.main", marginBottom: "16px" }} />
                    <Typography sx={{ fontSize: "18px", color: "error.main" }}>{error}</Typography>
                </Box>
            )}

            {!loading && !error && recipes.length === 0 && (
                <Box sx={{ textAlign: "center", mt: 8, px: 3, color: "text.secondary" }}>
                    <MenuBookIcon sx={{ fontSize: 56, mb: 1, opacity: 0.6 }} />
                    <Typography variant="h6" sx={{ color: "text.primary", mb: 1 }}>
                        עוד אין כאן מתכונים
                    </Typography>
                    <Typography variant="body1">
                        לחצו על + כדי להוסיף מתכון מטקסט, קישור, תמונה או ריל באינסטגרם.
                    </Typography>
                </Box>
            )}

            {hasRecipes && filteredRecipes.length === 0 && (
                <Box sx={{ textAlign: "center", mt: 6, px: 3, color: "text.secondary" }}>
                    <SearchOffIcon sx={{ fontSize: 48, mb: 1, opacity: 0.6 }} />
                    <Typography variant="h6" sx={{ color: "text.primary", mb: 1 }}>
                        לא נמצאו מתכונים
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                        נסו מילת חיפוש אחרת או קטגוריה אחרת.
                    </Typography>
                    <Button
                        variant="outlined"
                        onClick={() => {
                            setSearchValue("");
                            setSelectedCategories([]);
                        }}
                        sx={{ borderRadius: "20px" }}
                    >
                        נקה סינון
                    </Button>
                </Box>
            )}

            {/* Fullscreen Recipe Display */}
            {fullscreenRecipe && (
                <Box
                    sx={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        bgcolor: "background.default",
                        zIndex: 1300,
                        overflow: "hidden",
                        animation: "slideIn 0.3s ease-out",
                        "@keyframes slideIn": {
                            "0%": { transform: "translateY(100%)" },
                            "100%": { transform: "translateY(0)" },
                        },
                    }}
                >
                    <RecipeCard
                        recipeDoc={fullscreenRecipe}
                        user={user}
                        onUpdate={(recipe) => {
                            handleRecipeUpdate(recipe);
                            setFullscreenRecipe(recipe);
                        }}
                        onDelete={handleDeleteClick}
                        isFullscreen={true}
                        onCloseFullscreen={handleCloseFullscreen}
                        fullscreenMode={fullscreenMode}
                        onOpenFullscreen={handleOpenFullscreen}
                    />
                </Box>
            )}

            {hasRecipes && filteredRecipes.length > 0 && (
                <Box>
                    {sortType === "alphabet"
                        ? sortedRecipes.map((r) => renderCard(r))
                        : categories.map((cat) => {
                              const catRecipes = sortedRecipes.filter((r) => (r.recipe.categories || []).includes(cat));
                              if (catRecipes.length === 0) return null;
                              return (
                                  <Box key={cat} sx={{ mt: 1.5 }}>
                                      <Typography
                                          variant="subtitle1"
                                          sx={{ fontWeight: "bold", color: "text.secondary", mb: 0.5, px: 0.5 }}
                                      >
                                          {cat}
                                      </Typography>
                                      {catRecipes.map((r) => renderCard(r, true))}
                                  </Box>
                              );
                          })}
                </Box>
            )}

            <AddRecipe user={user} onRecipeAdded={handleNewRecipe} />
        </Box>
    );
};

export default HomePage;
