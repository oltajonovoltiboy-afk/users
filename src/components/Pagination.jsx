const Pagination = ({ page, setPage, total, limit }) => {
    const totalPages = Math.max(1, Math.ceil(total / limit));

    return (
        <div style={{ marginTop: "1rem", display: "flex", justifyContent: "center", alignItems: "center", gap: "1rem" }}>
            <button onClick={() => setPage(p => p - 1)} disabled={page === 1}>Oldingi</button>
            <span>{page} / {totalPages}</span>
            <button onClick={() => setPage(p => p + 1)} disabled={page >= totalPages}>Keyingi</button>
        </div>
    );
};

export default Pagination;
