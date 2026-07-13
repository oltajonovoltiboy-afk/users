import { useState } from "react";

const SearchBar = ({ onSearch, placeholder = "Qidirish..." }) => {
    const [value, setValue] = useState("");

    const handleSearch = () => {
        onSearch(value.trim());
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            handleSearch();
        }
    };

    return (
        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem", maxWidth: "500px" }}>
            <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                style={{ flex: 1, padding: "8px 12px", border: "1px solid #ccc", borderRadius: "4px" }}
            />
            <button onClick={handleSearch} style={{ padding: "8px 16px", cursor: "pointer" }}>
                🔍 Qidirish
            </button>
        </div>
    );
};

export default SearchBar;
