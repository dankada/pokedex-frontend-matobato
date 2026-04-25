import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCustomPokemon, getEdits, markDeleted, deleteCustomPokemon } from '../utils/storage';

const API = 'http://localhost:5000/api';

function Detail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pokemon, setPokemon] = useState(null);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        // Check if it's a custom Pokémon first
        const custom = getCustomPokemon().find(p => String(p.id) === String(id));
        if (custom) {
          setPokemon(custom);
          setDescription(custom.description || 'No description.');
          setLoading(false);
          
          return;
        }

        // Otherwise fetch from API
        const [pokemonRes, speciesRes] = await Promise.all([
          fetch(`${API}/pokemon/${id}`).then(r => r.json()),
          fetch(`${API}/pokemon-species/${id}`).then(r => r.json()),
        ]);

        // Apply any edits from localStorage
        const edits = getEdits();
        const merged = edits[pokemonRes.id]
          ? { ...pokemonRes, ...edits[pokemonRes.id] }
          : pokemonRes;

        setPokemon(merged);

        // Get English flavor text
        const flavorEntry = speciesRes.flavor_text_entries?.find(
          e => e.language.name === 'en'
        );
        // Use edited description if available
        setDescription(
          edits[pokemonRes.id]?.description ||
          flavorEntry?.flavor_text?.replace(/\f/g, ' ') ||
          'No description available.'
        );
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [id]);

  function handleDelete() {
    if (!confirm(`Delete ${pokemon.name}?`)) return;

    if (pokemon.isCustom) {
      deleteCustomPokemon(pokemon.id);
    } else {
      markDeleted(pokemon.id);
    }
    navigate('/');
  }

  if (loading) return <p style={{ textAlign: 'center' }}>Loading...</p>;
  if (!pokemon) return <p style={{ textAlign: 'center' }}>Pokémon not found.</p>;

  const sprites = pokemon.sprites || {};
  const spriteList = [
    sprites.front_default,
    sprites.back_default,
    sprites.front_shiny,
    sprites.back_shiny,
  ].filter(Boolean);

  const abilities = pokemon.abilities || [];
  const stats = pokemon.stats || [];
  const cryUrl = pokemon.cries?.latest;

  return (
    
    <div style={{ padding: '24px', maxWidth: '600px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
      
      <button onClick={() => navigate('/')}>&larr; Back</button>

      <h1 style={{ textTransform: 'capitalize', marginTop: '16px' }}>
        {pokemon.name}
        {pokemon.isCustom && (
          <span style={{ fontSize: '14px', color: '#2563eb', marginLeft: '8px' }}>
            Custom
          </span>
        )}
      </h1>

      {/* Sprites */}
      <div style={{ textAlign: 'center', margin: '16px 0' }}>
        {(() => {
          const imgs = [
            pokemon.sprites?.front_default,
            pokemon.sprites?.back_default,
            pokemon.sprites?.front_shiny,
            pokemon.sprites?.back_shiny,
            pokemon.sprite,
          ].filter(Boolean);

          if (imgs.length === 0) return null;

          return imgs.map((src, i) => (
            <img key={i} src={src} alt={pokemon.name} width={96} height={96} style={{ objectFit: 'contain' }} />
          ));
        })()}
      </div>

      {/* Cry audio */}
      {cryUrl && (
        <div style={{ marginTop: '12px' }}>
          <strong>Cry:</strong>
          <audio controls src={cryUrl} style={{ marginLeft: '8px' }} />
        </div>
      )}

      {/* Description */}
      <p style={{ marginTop: '16px', fontStyle: 'italic', textAlign: 'center' }}>{description}</p>

      {/* Basic info */}
      <table style={{ marginTop: '16px', borderCollapse: 'collapse', width: '100%' }}>
        <tbody>
          {[
            ['Height', pokemon.height ? `${pokemon.height / 10} m` : pokemon.height],
            ['Weight', pokemon.weight ? `${pokemon.weight / 10} kg` : pokemon.weight],
            ['Base Experience', pokemon.base_experience],
          ].map(([label, value]) => (
            <tr key={label}>
              <td style={{ padding: '6px', fontWeight: 'bold', border: '1px solid #eee' }}>{label}</td>
              <td style={{ padding: '6px', border: '1px solid #eee' }}>{value ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Abilities */}
      {abilities.length > 0 && (
        <div style={{ marginTop: '16px' }}>
          <strong>Abilities:</strong>
          <ul>
            {abilities.map((a, i) => (
              <li key={i} style={{ textTransform: 'capitalize' }}>
                {a.ability?.name || a}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Stats */}
      {stats.length > 0 && (
        <div style={{ marginTop: '16px' }}>
          <strong>Base Stats:</strong>
          {stats.map((s, i) => (
            <div key={i} style={{ marginTop: '4px' }}>
              <span style={{ textTransform: 'capitalize', minWidth: '140px', display: 'inline-block' }}>
                {s.stat?.name || s.name}:
              </span>
              <strong>{s.base_stat ?? s.value}</strong>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
        <button onClick={() => navigate(`/edit/${pokemon.id}`)}>Edit</button>
        <button
          onClick={handleDelete}
          style={{ background: '#dc2626', color: 'white', border: 'none', padding: '6px 16px', cursor: 'pointer' }}
        >
          Delete
        </button>
      </div>
    </div>
  );
}


export default Detail;