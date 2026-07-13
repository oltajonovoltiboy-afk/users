import { useEffect, useRef } from "react";

// Ro'yxat pastiga qo'yiladigan "sentinel" elementga ref beradi.
// Foydalanuvchi pastga tushib shu elementni ko'rgan zahoti onIntersect chaqiriladi
// (YouTube'dagi kabi - pastga tushganda avtomatik keyingi qism yuklanadi).
const useInfiniteScrollTrigger = (onIntersect, { enabled = true } = {}) => {
    const sentinelRef = useRef(null);

    useEffect(() => {
        if (!enabled || !sentinelRef.current) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting) onIntersect();
            },
            { threshold: 1, rootMargin: "200px" }
        );

        observer.observe(sentinelRef.current);
        return () => observer.disconnect();
    }, [onIntersect, enabled]);

    return sentinelRef;
};

export default useInfiniteScrollTrigger;
