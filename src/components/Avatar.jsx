import { useState } from "react";

const COLORS = ["#f87171", "#fb923c", "#fbbf24", "#a3e635", "#34d399", "#22d3ee", "#60a5fa", "#a78bfa", "#f472b6"];

const getColor = (seed) => {
    const str = String(seed || "");
    let hash = 0;
    for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
    return COLORS[Math.abs(hash) % COLORS.length];
};

const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
};

// src yuklanmasa (404, bloklangan, yo'q) yoki umuman berilmasa - ismning bosh
// harflaridan iborat rangli placeholder ko'rsatiladi, jadval buzilmaydi.
const Avatar = ({ src, name, size = 40, rounded = true }) => {
    const [error, setError] = useState(false);

    if (!src || error) {
        return (
            <div
                style={{
                    width: size,
                    height: size,
                    borderRadius: rounded ? "50%" : "6px",
                    background: getColor(name),
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: size * 0.4,
                    fontWeight: 600,
                    flexShrink: 0,
                }}
                title={name}
            >
                {getInitials(name)}
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={name}
            width={size}
            height={size}
            loading="lazy"
            onError={() => setError(true)}
            style={{ borderRadius: rounded ? "50%" : "6px", objectFit: "cover", width: size, height: size, flexShrink: 0 }}
        />
    );
};

export default Avatar;
