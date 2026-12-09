import { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'

const STORAGE_KEY_PREFIX = 'colorSettings_'

const DEFAULT_COLORS = {
    'Безопасность': { planColor: '#dc3545', factColor: '#ffc0cb' },
    'Качество': { planColor: '#0d6efd', factColor: '#6f42c1' },
    'Производство': { planColor: '#ffc107', factColor: '#fd7e14' },
    'Экономика': { planColor: '#198754', factColor: '#90ee90' },
    'Корпоративная культура': { planColor: '#0dcaf0', factColor: '#c39bd3' },
}

const DEFAULT_FALLBACK = { planColor: '#adb5bd', factColor: '#8b4513' }

const ColorSettingsContext = createContext(null)

export function ColorSettingsProvider({ children }) {
    const { user } = useAuth()

    const storageKey = user
        ? `${STORAGE_KEY_PREFIX}${user.username}`
        : `${STORAGE_KEY_PREFIX}guest`

    const [colors, setColors] = useState({})

    useEffect(() => {
        try {
            const saved = localStorage.getItem(storageKey)
            setColors(saved ? JSON.parse(saved) : {})
        } catch {
            setColors({})
        }
    }, [storageKey])

    useEffect(() => {
        try {
            localStorage.setItem(storageKey, JSON.stringify(colors))
        } catch {
            // ignore
        }
    }, [colors, storageKey])

    const getColorsForBlock = (blockTitle) => {
        if (!blockTitle) return DEFAULT_FALLBACK
        const t = blockTitle.trim()
        if (colors[t]) return colors[t]
        return DEFAULT_COLORS[t] || DEFAULT_FALLBACK
    }

    const setBlockColors = (blockTitle, planColor, factColor) => {
        setColors((prev) => ({
            ...prev,
            [blockTitle]: { planColor, factColor },
        }))
    }

    const resetBlockColors = (blockTitle) => {
        setColors((prev) => {
            const next = { ...prev }
            delete next[blockTitle]
            return next
        })
    }

    const resetAll = () => setColors({})

    return (
        <ColorSettingsContext.Provider
            value={{
                colors,
                getColorsForBlock,
                setBlockColors,
                resetBlockColors,
                resetAll,
                DEFAULT_COLORS,
                DEFAULT_FALLBACK,
            }}
        >
            {children}
        </ColorSettingsContext.Provider>
    )
}

export function useColorSettings() {
    const ctx = useContext(ColorSettingsContext)
    if (!ctx) throw new Error('useColorSettings must be used within ColorSettingsProvider')
    return ctx
}