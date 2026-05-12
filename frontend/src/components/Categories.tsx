import { useState } from 'react'

const CATEGORIES = [
    { id: 'sports', emoji: '🏀', label: 'Sports', desc: 'Athletes, teams, GOATs' },
    { id: 'music', emoji: '🎵', label: 'Music', desc: 'Artists, genres, hot takes' },
    { id: 'popculture', emoji: '🎬', label: 'Pop Culture', desc: 'Movies, shows, trends' },
    { id: 'personality', emoji: '🧠', label: 'Personality', desc: 'How you think and feel' },
    { id: 'food', emoji: '🍕', label: 'Food & Drink', desc: 'Tastes, habits, opinions' },
    { id: 'travel', emoji: '✈️', label: 'Travel', desc: 'Where and how you go' },
    { id: 'tech', emoji: '💻', label: 'Tech', desc: 'Gadgets, apps, platforms' },
    { id: 'gaming', emoji: '🎮', label: 'Gaming', desc: 'Games, consoles, debates' },
    { id: 'work', emoji: '💼', label: 'Work & Career', desc: 'Ambition, style, balance' },
    { id: 'relationships', emoji: '❤️', label: 'Relationships', desc: 'Dating, friendship, bonds' },
    { id: 'society', emoji: '🌍', label: 'Society', desc: 'Culture, norms, the world' },
    { id: 'lifestyle', emoji: '🎨', label: 'Lifestyle', desc: 'Habits, values, routines' },
]

interface Props {
    onSelect: (categoryId: string, label: string) => void
}

function Categories({ onSelect }: Props) {
    const [active, setActive] = useState<string | null>(null)

    function handleClick(id: string, label: string) {
        setActive(id)
        onSelect(id, label)
    }

    return (
    <div className="w-full max-w-4xl mx-auto px-6">
        <p className="text-sm text-gray-400 text-center mb-4 uppercase tracking-widest font-medium">
            or browse by category
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
            {CATEGORIES.map(cat => (
                <button
                    key={cat.id}
                    onClick={() => handleClick(cat.id, cat.label)}
                    className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl border transition-all duration-150
                        ${active === cat.id
                            ? 'bg-emerald-200 border-emerald-400 text-emerald-800'
                            : 'bg-white/80 border-gray-200 text-gray-700 hover:border-primary hover:bg-white'
                        }`}
                >
                    <span className="text-xl">{cat.emoji}</span>
                    <span className="text-sm font-medium">{cat.label}</span>
                </button>
            ))}
        </div>
    </div>
)
}

export default Categories