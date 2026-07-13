import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import SearchAutocomplete from "../../components/SearchAutocomplete";
import Avatar from "../../components/Avatar";
import Pagination from "../../components/Pagination";
import { tableStyle, theadRowStyle, thStyle, tbodyRowStyle, tdStyle, emptyRowStyle } from "../../utils/tableStyles";

const LIMIT = 10;
const SEARCH_STORAGE_KEY = "products_search";

// Modul darajasidagi kesh — bir xil so'rov (search + sort + skip) uchun
// qayta-qayta server'ga so'rov yubormaslik uchun natijalarni saqlab turadi.
const requestCache = new Map();

const buildCacheKey = ({ search, sortBy, order, skip }) =>
    `${search}|${sortBy}|${order}|${skip}`;

const buildUrl = ({ search, sortBy, order, skip }) => {
    const params = new URLSearchParams();
    params.set("limit", LIMIT);
    params.set("skip", skip);
    if (sortBy) {
        params.set("sortBy", sortBy);
        params.set("order", order);
    }
    if (search) {
        return `https://dummyjson.com/products/search?q=${encodeURIComponent(search)}&${params.toString()}`;
    }
    return `https://dummyjson.com/products?${params.toString()}`;
};

const SORT_OPTIONS = [
    { value: "", label: "Saralanmagan" },
    { value: "title", label: "Nomi bo'yicha" },
    { value: "price", label: "Narxi bo'yicha" },
    { value: "rating", label: "Reyting bo'yicha" },
    { value: "stock", label: "Ombordagi soni bo'yicha" },
];

const ProductPage = () => {
    const [products, setProducts] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);

    // qidiruv so'rovi localStorage'da saqlanadi, sahifa qayta yuklansa ham yo'qolmaydi
    const [search, setSearch] = useState(() => localStorage.getItem(SEARCH_STORAGE_KEY) || "");

    const [sortBy, setSortBy] = useState("");
    const [order, setOrder] = useState("asc");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Ma'lumotlarni yuklash (sahifa bo'yicha)
    const fetchProducts = useCallback(async (currentPage) => {
        const skip = (currentPage - 1) * LIMIT;
        const params = { search, sortBy, order, skip };
        const cacheKey = buildCacheKey(params);

        setLoading(true);
        setError(null);

        try {
            let data;
            if (requestCache.has(cacheKey)) {
                data = requestCache.get(cacheKey);
            } else {
                const res = await axios.get(buildUrl(params));
                data = res.data;
                requestCache.set(cacheKey, data);
            }
            setProducts(data.products);
            setTotal(data.total);
        } catch (err) {
            console.error("Mahsulotlarni yuklashda xatolik:", err);
            setError("Mahsulotlarni yuklashda xatolik yuz berdi.");
        } finally {
            setLoading(false);
        }
    }, [search, sortBy, order]);

    // qidiruv, saralash yoki sahifa o'zgarsa — ro'yxatni qayta yuklaymiz
    useEffect(() => {
        fetchProducts(page);
    }, [fetchProducts, page]);

    const handleSearch = (value) => {
        setSearch(value);
        setPage(1);
        localStorage.setItem(SEARCH_STORAGE_KEY, value);
    };

    const fetchSuggestions = useCallback(async (query) => {
        const res = await axios.get(`https://dummyjson.com/products/search?q=${encodeURIComponent(query)}&limit=5&select=id,title`);
        return res.data.products.map((p) => ({ id: p.id, label: p.title }));
    }, []);

    const handleRefresh = () => {
        // joriy so'rov uchun keshni tozalab, qaytadan serverdan yuklaymiz
        requestCache.clear();
        fetchProducts(page);
    };

    const toggleOrder = () => {
        setOrder((prev) => (prev === "asc" ? "desc" : "asc"));
        setPage(1);
    };

    return (
        <section>
            <h2>Mahsulotlar</h2>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem", alignItems: "flex-start" }}>
                <SearchAutocomplete
                    onSearch={handleSearch}
                    fetchSuggestions={fetchSuggestions}
                    placeholder="Mahsulot nomi bo'yicha qidirish..."
                    initialValue={search}
                />

                <select value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(1); }} style={{ padding: "8px", borderRadius: "4px" }}>
                    {SORT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </select>
                <button
                    onClick={toggleOrder}
                    disabled={!sortBy}
                    style={{ padding: "8px 12px", cursor: sortBy ? "pointer" : "not-allowed" }}
                >
                    {order === "asc" ? "⬆ O'sish" : "⬇ Kamayish"}
                </button>

                <button onClick={handleRefresh} style={{ padding: "8px 12px", cursor: "pointer" }}>
                    🔄 Yangilash
                </button>
            </div>

            {search && (
                <p style={{ color: "#666", marginTop: "-0.5rem", marginBottom: "1rem" }}>
                    "{search}" bo'yicha natijalar — jami {total} ta
                </p>
            )}

            {error && <p style={{ color: "red" }}>{error}</p>}

            <table style={tableStyle}>
                <thead>
                    <tr style={theadRowStyle}>
                        <th style={thStyle}>ID</th>
                        <th style={thStyle}>Rasm</th>
                        <th style={thStyle}>Nomi</th>
                        <th style={thStyle}>Kategoriya</th>
                        <th style={thStyle}>Narxi</th>
                        <th style={thStyle}>Reyting</th>
                        <th style={thStyle}>Ombordagi soni</th>
                    </tr>
                </thead>
                <tbody>
                    {products.map((product) => (
                        <tr key={product.id} style={tbodyRowStyle}>
                            <td style={tdStyle}>{product.id}</td>
                            <td style={tdStyle}><Avatar src={product.thumbnail} name={product.title} size={50} rounded={false} /></td>
                            <td style={tdStyle}>{product.title}</td>
                            <td style={tdStyle}>{product.category}</td>
                            <td style={tdStyle}>${product.price}</td>
                            <td style={tdStyle}>⭐ {product.rating}</td>
                            <td style={tdStyle}>{product.stock}</td>
                        </tr>
                    ))}
                    {!loading && products.length === 0 && (
                        <tr><td colSpan="7" style={emptyRowStyle}>Hech narsa topilmadi</td></tr>
                    )}
                </tbody>
            </table>

            {loading && <p style={{ textAlign: "center", marginTop: "1rem" }}>Yuklanmoqda...</p>}

            <Pagination page={page} setPage={setPage} total={total} limit={LIMIT} />
        </section>
    );
};

export default ProductPage;
