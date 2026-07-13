import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import SearchAutocomplete from "../../components/SearchAutocomplete";
import Avatar from "../../components/Avatar";
import useUsersMap from "../../hooks/useUsersMap";
import Pagination from "../../components/Pagination";
import { tableStyle, theadRowStyle, thStyle, tbodyRowStyle, tdStyle, emptyRowStyle } from "../../utils/tableStyles";

const LIMIT = 10;
const recipesCache = new Map();

const buildUrl = ({ search, skip }) => {
    if (search) {
        return `https://dummyjson.com/recipes/search?q=${encodeURIComponent(search)}&limit=${LIMIT}&skip=${skip}`;
    }
    return `https://dummyjson.com/recipes?limit=${LIMIT}&skip=${skip}`;
};

const RetseptPage = () => {
    const [recipes, setRecipes] = useState([])
    const [total, setTotal] = useState(0)
    const [page, setPage] = useState(1)
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(false)

    const fetchRecipes = useCallback(async (currentPage) => {
        const skip = (currentPage - 1) * LIMIT
        const cacheKey = `${search}|${skip}`
        setLoading(true)
        try {
            let data;
            if (recipesCache.has(cacheKey)) {
                data = recipesCache.get(cacheKey)
            } else {
                const res = await axios.get(buildUrl({ search, skip }))
                data = res.data
                recipesCache.set(cacheKey, data)
            }
            setRecipes(data.recipes)
            setTotal(data.total)
        } catch (error) {
            console.error("Retseptlarni yuklashda xatolik:", error);
        } finally {
            setLoading(false)
        }
    }, [search])

    useEffect(() => {
        fetchRecipes(page)
    }, [fetchRecipes, page])

    // retseptlarga tegishli userId'lar orqali foydalanuvchilarni (mualliflarni) chaqiramiz
    const userIds = recipes.map(recipe => recipe.userId)
    const usersMap = useUsersMap(userIds)

    const handleSearch = (value) => {
        setSearch(value)
        setPage(1)
    }

    const fetchSuggestions = useCallback(async (query) => {
        const res = await axios.get(`https://dummyjson.com/recipes/search?q=${encodeURIComponent(query)}&limit=5&select=id,name`)
        return res.data.recipes.map(r => ({ id: r.id, label: r.name }))
    }, [])

    return <section>
        <h2>Retseptlar</h2>
        <div style={{ marginBottom: "1rem" }}>
            <SearchAutocomplete
                onSearch={handleSearch}
                fetchSuggestions={fetchSuggestions}
                placeholder="Retsept nomi bo'yicha qidirish..."
            />
        </div>
        {search && (
            <p style={{ color: "#666", marginTop: "-0.5rem", marginBottom: "1rem" }}>
                "{search}" bo'yicha natijalar — jami {total} ta
            </p>
        )}

        <table style={tableStyle}>
            <thead>
                <tr style={theadRowStyle}>
                    <th style={thStyle}>ID</th>
                    <th style={thStyle}>Rasm</th>
                    <th style={thStyle}>Nomi</th>
                    <th style={thStyle}>Oshxona</th>
                    <th style={thStyle}>🕐 Vaqt</th>
                    <th style={thStyle}>Qiyinlik</th>
                    <th style={thStyle}>Muallif</th>
                </tr>
            </thead>
            <tbody>
                {recipes.map(recipe => {
                    const author = usersMap[recipe.userId]
                    const authorName = author ? `${author.firstName} ${author.lastName}` : ""
                    const totalTime = (recipe.prepTimeMinutes || 0) + (recipe.cookTimeMinutes || 0)
                    return (
                        <tr key={recipe.id} style={tbodyRowStyle}>
                            <td style={tdStyle}>{recipe.id}</td>
                            <td style={tdStyle}><Avatar src={recipe.image} name={recipe.name} size={50} rounded={false} /></td>
                            <td style={tdStyle}>{recipe.name}</td>
                            <td style={tdStyle}>{recipe.cuisine}</td>
                            <td style={tdStyle}>{totalTime} daqiqa</td>
                            <td style={tdStyle}>{recipe.difficulty}</td>
                            <td style={tdStyle}>
                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                    <Avatar src={author?.image} name={authorName} size={30} />
                                    <span>{author ? authorName : `ID: ${recipe.userId}`}</span>
                                </div>
                            </td>
                        </tr>
                    )
                })}
                {!loading && recipes.length === 0 && (
                    <tr><td colSpan="7" style={emptyRowStyle}>Hech narsa topilmadi</td></tr>
                )}
            </tbody>
        </table>

        {loading && <p style={{ textAlign: "center", marginTop: "1rem" }}>Yuklanmoqda...</p>}

        <Pagination page={page} setPage={setPage} total={total} limit={LIMIT} />
    </section>
}
export default RetseptPage;
