import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import SearchAutocomplete from "../../components/SearchAutocomplete";
import Avatar from "../../components/Avatar";
import Pagination from "../../components/Pagination";
import { tableStyle, theadRowStyle, thStyle, tbodyRowStyle, tdStyle, emptyRowStyle } from "../../utils/tableStyles";

const LIMIT = 10;
const usersCache = new Map();

const buildUrl = ({ search, skip }) => {
    if (search) {
        return `https://dummyjson.com/users/search?q=${encodeURIComponent(search)}&limit=${LIMIT}&skip=${skip}`;
    }
    return `https://dummyjson.com/users?limit=${LIMIT}&skip=${skip}`;
};

const UsersPage = () => {

    const [users, setUsers] = useState([])
    const [total, setTotal] = useState(0)
    const [page, setPage] = useState(1)
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(false)

    const fetchUsers = useCallback(async (currentPage) => {
        const skip = (currentPage - 1) * LIMIT
        const cacheKey = `${search}|${skip}`
        setLoading(true)
        try {
            let data;
            if (usersCache.has(cacheKey)) {
                data = usersCache.get(cacheKey)
            } else {
                const res = await axios.get(buildUrl({ search, skip }))
                data = res.data
                usersCache.set(cacheKey, data)
            }
            setUsers(data.users)
            setTotal(data.total)
        } catch (error) {
            console.error("Foydalanuvchilarni yuklashda xatolik:", error);
        } finally {
            setLoading(false)
        }
    }, [search])

    useEffect(() => {
        fetchUsers(page)
    }, [fetchUsers, page])

    const handleSearch = (value) => {
        setSearch(value)
        setPage(1)
    }

    const fetchSuggestions = useCallback(async (query) => {
        const res = await axios.get(`https://dummyjson.com/users/search?q=${encodeURIComponent(query)}&limit=5&select=id,firstName,lastName`)
        return res.data.users.map(u => ({ id: u.id, label: `${u.firstName} ${u.lastName}` }))
    }, [])

    return <section>
        <h2>Foydalanuvchilar</h2>
        <div style={{ marginBottom: "1rem" }}>
            <SearchAutocomplete
                onSearch={handleSearch}
                fetchSuggestions={fetchSuggestions}
                placeholder="Ism, familiya yoki email bo'yicha qidirish..."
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
                    <th style={thStyle}>Ism</th>
                    <th style={thStyle}>Familiya</th>
                    <th style={thStyle}>Yosh</th>
                    <th style={thStyle}>Email</th>
                </tr>
            </thead>
            <tbody>
                {users.map(user => (
                    <tr key={user.id} style={tbodyRowStyle}>
                        <td style={tdStyle}>{user.id}</td>
                        <td style={tdStyle}><Avatar src={user.image} name={`${user.firstName} ${user.lastName}`} size={40} /></td>
                        <td style={tdStyle}>{user.firstName}</td>
                        <td style={tdStyle}>{user.lastName}</td>
                        <td style={tdStyle}>{user.age}</td>
                        <td style={tdStyle}>{user.email}</td>
                    </tr>
                ))}
                {!loading && users.length === 0 && (
                    <tr><td colSpan="6" style={emptyRowStyle}>Hech narsa topilmadi</td></tr>
                )}
            </tbody>
        </table>

        {loading && <p style={{ textAlign: "center", marginTop: "1rem" }}>Yuklanmoqda...</p>}

        <Pagination page={page} setPage={setPage} total={total} limit={LIMIT} />
    </section>
}
export default UsersPage;
