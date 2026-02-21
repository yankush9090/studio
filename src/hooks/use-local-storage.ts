'use client';

import { useState, useEffect, Dispatch, SetStateAction } from 'react';

// The hook now returns a loading status.
export function useLocalStorage<T>(key: string, initialValue: T): [T, Dispatch<SetStateAction<T>>, boolean] {
    const [storedValue, setStoredValue] = useState<T>(initialValue);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        // We can't access localStorage on the server, so we do it in an effect.
        if (typeof window !== 'undefined') {
            try {
                const item = window.localStorage.getItem(key);
                if (item) {
                    setStoredValue(JSON.parse(item));
                }
            } catch (error) {
                console.log("Error reading from local storage:", error);
                setStoredValue(initialValue);
            } finally {
                // Mark as loaded once we've tried to read from localStorage.
                setIsLoaded(true);
            }
        }
    // We only want this to run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    const setValue: Dispatch<SetStateAction<T>> = (value) => {
        try {
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            if (typeof window !== 'undefined') {
                window.localStorage.setItem(key, JSON.stringify(valueToStore));
            }
        } catch (error) {
            console.log("Error writing to local storage:", error);
        }
    };

    // Return the value, the setter, and the loading status.
    return [storedValue, setValue, isLoaded];
}
