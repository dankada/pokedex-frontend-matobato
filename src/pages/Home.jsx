import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCustomPokemon, getEdits, getDeletedIds } from '../utils/storage';

const API = 'http://localhost:5000/api';

function Home() {
  const [pokemonList, setPokemonList] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadAll() {
      try {
        // 1. Fetch list of 30 from our backend
        const listRes = await fetch(`${API}/pokemon`);
        const listData = await listRes.json();

        // 2. Fetch full details for each (to get sprites)
        const details = await Promise.all(
          listData.results.map(p =>
            fetch(`${API}/pokemon/${p.name}`).then(r => r.json())
          )
        );

        // 3. Apply localStorage state
        const deletedIds = getDeletedIds();
        const edits = getEdits();

        const filtered = details
          .filter(p => !deletedIds.includes(p.id))
          .map(p => (edits[p.id] ? { ...p, ...edits[p.id] } : p));

        // 4. Add custom pokemon at the end
        const custom = getCustomPokemon();

        setPokemonList([...filtered, ...custom]);
      } catch (err) {
        console.error('Failed to load Pokémon:', err);
      } finally {
        setLoading(false);
      }
    }

    loadAll();
  }, []);

  if (loading) return <p style={{ textAlign: 'center' }}>Loading Pokédex...</p>;

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Pokédex</h1>
        <button onClick={() => navigate('/add')}>+ Add Custom Pokémon</button>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
        gap: '16px',
        marginTop: '24px',
      }}>
        {pokemonList.map(pokemon => (
          <div
            key={pokemon.id}
            onClick={() => navigate(`/pokemon/${pokemon.id}`)}
            style={{
              border: '1px solid #ccc',
              borderRadius: '8px',
              padding: '12px',
              textAlign: 'center',
              cursor: 'pointer',
            }}
          >
            <img
              src={
                pokemon.sprites?.front_default ||
                pokemon.sprite ||
                'https://placehold.co/96x96?text=?'
              }
              alt={pokemon.name}
              width={80}
              height={80}
            />
            <p style={{ textTransform: 'capitalize', margin: '4px 0 0' }}>
              {pokemon.name}
            </p>
            {pokemon.isCustom && (
              <span style={{ fontSize: '11px', color: '#2563eb' }}>Custom</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Home;