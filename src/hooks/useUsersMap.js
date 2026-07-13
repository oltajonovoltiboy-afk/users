import axios from "axios";
import { useEffect, useRef, useState } from "react";

// userIds - shu sahifadagi elementlarga tegishli userId'lar ro'yxati
// qaytadi: { [userId]: userObject }
const useUsersMap = (userIds = []) => {
    const [usersMap, setUsersMap] = useState({});
    const cache = useRef({});

    const idsKey = [...new Set(userIds)].filter(Boolean).sort((a, b) => a - b).join(",");

    useEffect(() => {
        const uniqueIds = idsKey ? idsKey.split(",").map(Number) : [];
        const missingIds = uniqueIds.filter((id) => !cache.current[id]);

        if (missingIds.length === 0) return;

        async function fetchUsers() {
            try {
                const responses = await Promise.all(
                    missingIds.map((id) => axios.get(`https://dummyjson.com/users/${id}`))
                );
                responses.forEach((res) => {
                    cache.current[res.data.id] = res.data;
                });
                setUsersMap({ ...cache.current });
            } catch (error) {
                console.error("Foydalanuvchilarni yuklashda xatolik:", error);
            }
        }

        fetchUsers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [idsKey]);

    return usersMap;
};

export default useUsersMap;
