import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addCustomPokemon } from '../utils/storage';

const DEFAULT_STATS = [
  { name: 'hp', value: 50 },
  { name: 'attack', value: 50 },
  { name: 'defense', value: 50 },
  { name: 'special-attack', value: 50 },
  { name: 'special-defense', value: 50 },
  { name: 'speed', value: 50 },
];

function AddPokemon() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    description: '',
    height: '',
    weight: '',
    base_experience: '',
    sprite: '',
    abilitiesRaw: '',  // comma-separated input
  });

  const [stats, setStats] = useState(DEFAULT_STATS);

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleStatChange(index, value) {
    const updated = [...stats];
    updated[index].value = Number(value);
    setStats(updated);
  }

  function handleSubmit(e) {
    e.preventDefault();

    const abilities = form.abilitiesRaw
      .split(',')
      .map(a => ({ ability: { name: a.trim().toLowerCase() } }))
      .filter(a => a.ability.name);

    const formatted_stats = stats.map(s => ({
      stat: { name: s.name },
      base_stat: s.value,
    }));

    addCustomPokemon({
      name: form.name.toLowerCase(),
      description: form.description,
      height: Number(form.height),
      weight: Number(form.weight),
      base_experience: Number(form.base_experience),
      sprites: { front_default: form.sprite || null },
      abilities,
      stats: formatted_stats,
    });

    navigate('/');
  }

  return (
    <div style={{ padding: '24px', maxWidth: '500px', margin: '0 auto' }}>
      <button onClick={() => navigate('/')}>&larr; Back</button>
      <h1 style={{ marginTop: '16px' }}>Add Custom Pokémon</h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
        {[
          ['Name', 'name', 'text'],
          ['Sprite URL (optional)', 'sprite', 'text'],
          ['Description', 'description', 'text'],
          ['Height (in dm, e.g. 7 = 0.7m)', 'height', 'number'],
          ['Weight (in hg, e.g. 69 = 6.9kg)', 'weight', 'number'],
          ['Base Experience', 'base_experience', 'number'],
          ['Abilities (comma-separated)', 'abilitiesRaw', 'text'],
        ].map(([label, name, type]) => (
          <label key={name}>
            {label}
            <input
              type={type}
              name={name}
              value={form[name]}
              onChange={handleChange}
              required={name !== 'sprite' && name !== 'abilitiesRaw'}
              style={{ display: 'block', width: '100%', marginTop: '4px', padding: '6px' }}
            />
          </label>
        ))}

        <div>
          <strong>Base Stats:</strong>
          {stats.map((s, i) => (
            <label key={s.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
              <span style={{ textTransform: 'capitalize', minWidth: '140px' }}>{s.name}:</span>
              <input
                type="number"
                value={s.value}
                onChange={e => handleStatChange(i, e.target.value)}
                min={0}
                max={255}
                style={{ width: '70px', padding: '4px' }}
              />
            </label>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={handleSubmit}>Save Pokémon</button>
          <button onClick={() => navigate('/')}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default AddPokemon;