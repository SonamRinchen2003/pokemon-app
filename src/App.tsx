import { useEffect, useMemo, useState } from 'react'
import './App.css'

type PokemonListItem = Readonly<{ name: string; url: string }>

type PokemonDetail = Readonly<{
  name: string
  height: number
  weight: number
  sprites: { front_default: string | null }
  types: ReadonlyArray<{ type: { name: string } }>
  stats: ReadonlyArray<{ base_stat: number; stat: { name: string } }>
}>

const typeColors: Record<string, string> = {
  grass: '#4caf50',
  poison: '#9c27b0',
  fire: '#f97316',
  flying: '#60a5fa',
  water: '#3b82f6',
  bug: '#65a30d',
  normal: '#a8a77a',
  electric: '#f59e0b',
  ground: '#d97706',
  fairy: '#f9a8d4',
  fighting: '#ef4444',
  psychic: '#ec4899',
  rock: '#a78b4f',
  steel: '#94a3b8',
  ice: '#38bdf8',
  ghost: '#6366f1',
  dragon: '#6366f1',
  dark: '#0f172a',
}

function capitalize(text: string) {
  return text.length === 0 ? text : text[0].toUpperCase() + text.slice(1)
}

function getTypeColor(type: string) {
  return typeColors[type] ?? '#7c3aed'
}

export default function App() {
  const [list, setList] = useState<PokemonListItem[]>([])
  const [selectedName, setSelectedName] = useState<string | null>(null)
  const [detail, setDetail] = useState<PokemonDetail | null>(null)
  const [search, setSearch] = useState('')
  const [listLoading, setListLoading] = useState(true)
  const [detailLoading, setDetailLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setListLoading(true)
    setError(null)
    fetch('https://pokeapi.co/api/v2/pokemon?limit=20')
      .then((res) => res.json())
      .then((data) => {
        setList(data.results)
        setSelectedName(data.results[0]?.name ?? null)
      })
      .catch(() => setError('Unable to load Pokémon list.'))
      .finally(() => setListLoading(false))
  }, [])

  useEffect(() => {
    if (!selectedName) {
      setDetail(null)
      return
    }

    setDetailLoading(true)
    setError(null)
    fetch(`https://pokeapi.co/api/v2/pokemon/${selectedName}`)
      .then((res) => res.json())
      .then((data) => setDetail(data))
      .catch(() => setError('Unable to load Pokémon details.'))
      .finally(() => setDetailLoading(false))
  }, [selectedName])

  const filteredList = useMemo(() => {
    const normalized = search.trim().toLowerCase()
    if (!normalized) return list
    return list.filter((pokemon) => pokemon.name.toLowerCase().includes(normalized))
  }, [list, search])

  const selectedIndex = list.findIndex((pokemon) => pokemon.name === selectedName)

  function selectPokemon(name: string) {
    setSelectedName(name)
  }

  function selectPrevious() {
    if (selectedIndex > 0) {
      setSelectedName(list[selectedIndex - 1].name)
    }
  }

  function selectNext() {
    if (selectedIndex >= 0 && selectedIndex < list.length - 1) {
      setSelectedName(list[selectedIndex + 1].name)
    }
  }

  return (
    <main className="pokemon-app">
      <section className="pokemon-view">
        <aside className="pokemon-list-panel">
          <div className="panel-heading">
            <div>
              <h2>Pokémon</h2>
              <p className="subtle">Tap a Pokémon to display its card.</p>
            </div>
            <span className="badge">20</span>
          </div>

          <div className="search-box">
            <label htmlFor="search">Search</label>
            <input
              id="search"
              value={search}
              placeholder="Filter by name"
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="pokemon-list">
            {listLoading ? (
              Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="pokemon-card skeleton" />
              ))
            ) : filteredList.length === 0 ? (
              <div className="empty-state">No Pokémon match your search.</div>
            ) : (
              filteredList.map((pokemon) => {
                const active = pokemon.name === selectedName
                return (
                  <button
                    key={pokemon.name}
                    type="button"
                    className={`pokemon-item ${active ? 'active' : ''}`}
                    onClick={() => selectPokemon(pokemon.name)}
                  >
                    {capitalize(pokemon.name)}
                  </button>
                )
              })
            )}
          </div>
        </aside>

        <section className="pokemon-detail-panel">
          <div className="detail-header">
            <div>
              <h2>Detail card</h2>
              <p className="subtle">Real PokéAPI data appears here.</p>
            </div>
            <div className="nav-buttons">
              <button type="button" onClick={selectPrevious} disabled={selectedIndex <= 0}>
                Previous
              </button>
              <button
                type="button"
                onClick={selectNext}
                disabled={selectedIndex < 0 || selectedIndex >= list.length - 1}
              >
                Next
              </button>
            </div>
          </div>

          <div className="detail-card">
            {error ? (
              <div className="error-message">{error}</div>
            ) : detailLoading ? (
              <div className="detail-loading">Loading details…</div>
            ) : detail ? (
              <>
                <div className="detail-visual">
                  <div className="sprite-shell">
                    {detail.sprites.front_default ? (
                      <img
                        src={detail.sprites.front_default}
                        alt={detail.name}
                        loading="lazy"
                      />
                    ) : (
                      <div className="sprite-missing">No image available</div>
                    )}
                  </div>
                  <div>
                    <p className="pokemon-number">#{selectedIndex + 1}</p>
                    <h3>{capitalize(detail.name)}</h3>
                    <div className="type-list">
                      {detail.types.map(({ type }) => (
                        <span
                          key={type.name}
                          className="type-pill"
                          style={{ background: getTypeColor(type.name) }}
                        >
                          {capitalize(type.name)}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="stat-grid">
                  <div className="stat-item">
                    <span>Height</span>
                    <strong>{detail.height / 10} m</strong>
                  </div>
                  <div className="stat-item">
                    <span>Weight</span>
                    <strong>{detail.weight / 10} kg</strong>
                  </div>
                  <div className="stat-item">
                    <span>Stats</span>
                    <div className="stats-list">
                      {detail.stats.map((stat) => {
                        const width = Math.min(100, Math.round((stat.base_stat / 200) * 100))
                        return (
                          <div key={stat.stat.name} className="stat-row">
                            <div className="stat-label">{capitalize(stat.stat.name)}</div>
                            <div className="stat-bar-shell">
                              <div className="stat-bar" style={{ width: `${width}%` }} />
                            </div>
                            <span className="stat-value">{stat.base_stat}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="empty-state">
                Click a Pokémon from the left panel to see its image, types, and stats.
              </div>
            )}
          </div>
        </section>
      </section>
    </main>
  )
}
