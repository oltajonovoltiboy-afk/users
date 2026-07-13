import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import SearchAutocomplete from "../../components/SearchAutocomplete";
import Avatar from "../../components/Avatar";
import useUsersMap from "../../hooks/useUsersMap";
import Pagination from "../../components/Pagination";
import { tableStyle, theadRowStyle, thStyle, tbodyRowStyle, tdStyle, emptyRowStyle } from "../../utils/tableStyles";

const LIMIT = 10;
// Modul darajasidagi kesh - bir xil (search+skip) so'rov qayta yuborilmaydi
const postsCache = new Map();

const buildUrl = ({ search, skip }) => {
    if (search) {
        return `https://dummyjson.com/posts/search?q=${encodeURIComponent(search)}&limit=${LIMIT}&skip=${skip}`;
    }
    return `https://dummyjson.com/posts?limit=${LIMIT}&skip=${skip}`;
};

const PostPage = () => {
    const [posts, setPosts] = useState([])
    const [total, setTotal] = useState(0)
    const [page, setPage] = useState(1)
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(false)

    const fetchPosts = useCallback(async (currentPage) => {
        const skip = (currentPage - 1) * LIMIT
        const cacheKey = `${search}|${skip}`
        setLoading(true)
        try {
            let data;
            if (postsCache.has(cacheKey)) {
                data = postsCache.get(cacheKey)
            } else {
                const res = await axios.get(buildUrl({ search, skip }))
                data = res.data
                postsCache.set(cacheKey, data)
            }
            setPosts(data.posts)
            setTotal(data.total)
        } catch (error) {
            console.error("Postlarni yuklashda xatolik:", error);
        } finally {
            setLoading(false)
        }
    }, [search])

    // qidiruv yoki sahifa o'zgarganda ro'yxatni qayta yuklaymiz
    useEffect(() => {
        fetchPosts(page)
    }, [fetchPosts, page])

    // postlarga tegishli userId'lar orqali foydalanuvchilarni (mualliflarni) chaqiramiz
    const userIds = posts.map(post => post.userId)
    const usersMap = useUsersMap(userIds)

    const handleSearch = (value) => {
        setSearch(value)
        setPage(1)
    }

    const fetchSuggestions = useCallback(async (query) => {
        const res = await axios.get(`https://dummyjson.com/posts/search?q=${encodeURIComponent(query)}&limit=5&select=id,title`)
        return res.data.posts.map(p => ({ id: p.id, label: p.title }))
    }, [])

    return <section>
        <h2>Postlar</h2>
        <div style={{ marginBottom: "1rem" }}>
            <SearchAutocomplete
                onSearch={handleSearch}
                fetchSuggestions={fetchSuggestions}
                placeholder="Post sarlavhasi yoki matni bo'yicha qidirish..."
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
                    <th style={thStyle}>Sarlavha</th>
                    <th style={thStyle}>Muallif</th>
                    <th style={thStyle}>Teglar</th>
                    <th style={thStyle}>Layklar</th>
                    <th style={thStyle}>Ko'rishlar</th>
                </tr>
            </thead>
            <tbody>
                {posts.map(post => {
                    const author = usersMap[post.userId]
                    const authorName = author ? `${author.firstName} ${author.lastName}` : ""
                    return (
                        <tr key={post.id} style={tbodyRowStyle}>
                            <td style={tdStyle}>{post.id}</td>
                            <td style={tdStyle}>{post.title}</td>
                            <td style={tdStyle}>
                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                    <Avatar src={author?.image} name={authorName} size={30} />
                                    <span>{author ? authorName : `ID: ${post.userId}`}</span>
                                </div>
                            </td>
                            <td style={tdStyle}>{post.tags?.join(", ")}</td>
                            <td style={tdStyle}>{post.reactions?.likes ?? "-"}</td>
                            <td style={tdStyle}>{post.views}</td>
                        </tr>
                    )
                })}
                {!loading && posts.length === 0 && (
                    <tr><td colSpan="6" style={emptyRowStyle}>Hech narsa topilmadi</td></tr>
                )}
            </tbody>
        </table>

        {loading && <p style={{ textAlign: "center", marginTop: "1rem" }}>Yuklanmoqda...</p>}

        <Pagination page={page} setPage={setPage} total={total} limit={LIMIT} />
    </section>
}
export default PostPage;
