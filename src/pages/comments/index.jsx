import axios from "axios";
import { useCallback, useEffect, useMemo, useState } from "react";
import SearchAutocomplete from "../../components/SearchAutocomplete";
import Avatar from "../../components/Avatar";
import useInfiniteScrollTrigger from "../../hooks/useInfiniteScrollTrigger";
import { tableStyle, theadRowStyle, thStyle, tbodyRowStyle, tdStyle, emptyRowStyle } from "../../utils/tableStyles";

const LIMIT = 10;

// Eslatma: dummyjson.com/comments uchun alohida "search" endpointi yo'q,
// shuning uchun barcha izohlarni bir marta yuklab olib, qidiruv va
// "pastga tushganda ko'proq ko'rsatish" (infinite scroll) frontendda amalga oshiriladi.
const CommentsPage = () => {
    const [allComments, setAllComments] = useState([])
    const [loading, setLoading] = useState(true)
    const [visibleCount, setVisibleCount] = useState(LIMIT)
    const [search, setSearch] = useState("")

    useEffect(() => {
        async function getComments() {
            setLoading(true)
            try {
                const res = await axios.get(`https://dummyjson.com/comments?limit=0`)
                setAllComments(res.data.comments)
            } catch (error) {
                console.error("Izohlarni yuklashda xatolik:", error);
            } finally {
                setLoading(false)
            }
        }
        getComments()
    }, [])

    const filtered = useMemo(() => {
        if (!search) return allComments
        const q = search.toLowerCase()
        return allComments.filter(comment =>
            comment.body?.toLowerCase().includes(q) ||
            comment.user?.username?.toLowerCase().includes(q) ||
            comment.user?.fullName?.toLowerCase().includes(q)
        )
    }, [allComments, search])

    const total = filtered.length
    const visible = filtered.slice(0, visibleCount)
    const hasMore = visibleCount < total

    // qidiruv o'zgarganda ko'rsatilayotgan sonini boshidan boshlaymiz
    useEffect(() => {
        setVisibleCount(LIMIT)
    }, [search])

    // pastga tushilganda avtomatik ko'proq izohlarni ko'rsatish (YouTube uslubidagi scroll)
    const handleLoadMore = useCallback(() => {
        if (hasMore) setVisibleCount(prev => prev + LIMIT)
    }, [hasMore])

    const sentinelRef = useInfiniteScrollTrigger(handleLoadMore, { enabled: hasMore })

    const handleSearch = (value) => setSearch(value)

    // qidiruv taklifları serverga bormasdan, allaqachon yuklangan izohlar orasidan olinadi
    const fetchSuggestions = useCallback(async (query) => {
        const q = query.toLowerCase()
        const matches = allComments.filter(c => c.body?.toLowerCase().includes(q))
        const unique = []
        const seen = new Set()
        for (const c of matches) {
            const label = c.body.length > 60 ? `${c.body.slice(0, 60)}...` : c.body
            if (!seen.has(label)) {
                seen.add(label)
                unique.push({ id: c.id, label })
            }
            if (unique.length >= 5) break
        }
        return unique
    }, [allComments])

    return <section>
        <h2>Izohlar</h2>
        <div style={{ marginBottom: "1rem" }}>
            <SearchAutocomplete
                onSearch={handleSearch}
                fetchSuggestions={fetchSuggestions}
                placeholder="Izoh matni yoki foydalanuvchi bo'yicha qidirish..."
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
                    <th style={thStyle}>Izoh</th>
                    <th style={thStyle}>Foydalanuvchi</th>
                    <th style={thStyle}>Post ID</th>
                    <th style={thStyle}>Layklar</th>
                </tr>
            </thead>
            <tbody>
                {visible.map(comment => {
                    const userName = comment.user?.fullName || comment.user?.username || `ID: ${comment.user?.id ?? "-"}`
                    return (
                        <tr key={comment.id} style={tbodyRowStyle}>
                            <td style={tdStyle}>{comment.id}</td>
                            <td style={tdStyle}>{comment.body}</td>
                            <td style={tdStyle}>
                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                    <Avatar name={userName} size={30} />
                                    <span>{userName}</span>
                                </div>
                            </td>
                            <td style={tdStyle}>{comment.postId}</td>
                            <td style={tdStyle}>{comment.likes}</td>
                        </tr>
                    )
                })}
                {!loading && visible.length === 0 && (
                    <tr><td colSpan="5" style={emptyRowStyle}>Hech narsa topilmadi</td></tr>
                )}
            </tbody>
        </table>

        {loading && <p style={{ textAlign: "center", marginTop: "1rem" }}>Yuklanmoqda...</p>}

        {/* infinite scroll uchun kuzatiluvchi element */}
        <div ref={sentinelRef} style={{ height: "1px" }} />

        {!loading && hasMore && (
            <p style={{ textAlign: "center", marginTop: "1rem", color: "#888" }}>Ko'proq yuklanmoqda...</p>
        )}
        {!loading && !hasMore && visible.length > 0 && (
            <p style={{ textAlign: "center", marginTop: "1rem", color: "#888" }}>Barcha izohlar yuklandi ({total} ta)</p>
        )}
    </section>
}
export default CommentsPage;
