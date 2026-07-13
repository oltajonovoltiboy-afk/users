import { useEffect, useRef, useState } from "react";

// Yozayotganda (debounce bilan) fetchSuggestions chaqirib, natijalarni
// input tagida ro'yxat qilib ko'rsatadi. Bosilganda yoki Enter/tugma bilan qidiruv ishga tushadi.
const SearchAutocomplete = ({ onSearch, fetchSuggestions, placeholder = "Qidirish...", initialValue = "" }) => {
    const [value, setValue] = useState(initialValue);
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [loadingSuggestions, setLoadingSuggestions] = useState(false);
    const debounceRef = useRef(null);
    const containerRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        if (debounceRef.current) clearTimeout(debounceRef.current);

        const query = value.trim();
        if (!query) {
            setSuggestions([]);
            return undefined;
        }

        debounceRef.current = setTimeout(async () => {
            setLoadingSuggestions(true);
            try {
                const results = await fetchSuggestions(query);
                setSuggestions(results);
                setShowSuggestions(true);
            } catch (error) {
                console.error("Takliflarni yuklashda xatolik:", error);
            } finally {
                setLoadingSuggestions(false);
            }
        }, 300);

        return () => clearTimeout(debounceRef.current);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value]);

    const runSearch = (query) => {
        setValue(query);
        setShowSuggestions(false);
        onSearch(query.trim());
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") runSearch(value);
        if (e.key === "Escape") setShowSuggestions(false);
    };

    return (
        <div ref={containerRef} style={{ position: "relative", maxWidth: "500px" }}>
            <div style={{ display: "flex", gap: "0.5rem" }}>
                <input
                    type="text"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                    placeholder={placeholder}
                    style={{ flex: 1, padding: "8px 12px", border: "1px solid #ccc", borderRadius: "4px" }}
                />
                <button onClick={() => runSearch(value)} style={{ padding: "8px 16px", cursor: "pointer" }}>
                    🔍 Qidirish
                </button>
            </div>

            {showSuggestions && (suggestions.length > 0 || loadingSuggestions) && (
                <ul
                    style={{
                        position: "absolute",
                        top: "calc(100% + 4px)",
                        left: 0,
                        right: "88px",
                        background: "#fff",
                        border: "1px solid #ddd",
                        borderRadius: "4px",
                        listStyle: "none",
                        margin: 0,
                        padding: "4px 0",
                        maxHeight: "260px",
                        overflowY: "auto",
                        zIndex: 10,
                        boxShadow: "0 4px 10px rgba(0,0,0,0.12)",
                    }}
                >
                    {loadingSuggestions && <li style={{ padding: "8px 12px", color: "#888" }}>Yuklanmoqda...</li>}
                    {!loadingSuggestions &&
                        suggestions.map((s) => (
                            <li
                                key={s.id}
                                onMouseDown={() => runSearch(s.label)}
                                style={{ padding: "8px 12px", cursor: "pointer" }}
                                onMouseEnter={(e) => (e.currentTarget.style.background = "#f3f4f6")}
                                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                            >
                                {s.label}
                            </li>
                        ))}
                    {!loadingSuggestions && suggestions.length === 0 && (
                        <li style={{ padding: "8px 12px", color: "#888" }}>Hech narsa topilmadi</li>
                    )}
                </ul>
            )}
        </div>
    );
};

export default SearchAutocomplete;
