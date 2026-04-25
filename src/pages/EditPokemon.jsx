import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getCustomPokemon,
  getEdits,
  saveEdit,
  updateCustomPokemon,
} from '../utils/storage';

const API = 'http://localhost:5000/api';

function EditPokemon() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isCustom, setIsCustom] = useState(false);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: '',
    description: '',
    height: '',
    weight: '',
    base_experience: '',
    abilitiesRaw: '',
  });

  useEffect(() => {
    async function load() {
      // Check custom first
      const custom = getCustomPokemon().find(p => String(p.id) === String(id));
      if (custom) {
        setIsCustom(true);
        const abilityNames = (custom.abilities || [])
          .map(a => a.ability?.name || a)
          .join(', ');
        setForm({
          name: custom.name || '',
          description: custom.description || '',
          height: custom.height ?? '',
          weight: custom.weight ?? '',
          base_experience: custom.base_experience ?? '',
          abilitiesRaw: abilityNames,
        });
        setLoading(false);
        return;
      }

      // API Pokémon
      try {
        const res = await fetch(`${API}/pokemon/${id}`);
        const data = await res.json();
        const edits = getEdits();
        const merged = edits[data.id] ? { ...data, ...edits[data.id] } : data;

        const abilityNames = (merged.abilities || [])
          .map(a => a.ability?.name || a)
          .join(', ');

        // Get description from species if no edit yet
        let description = edits[data.id]?.description || '';
        if (!description) {
          const specRes = await fetch(`${API}/pokemon-species/${id}`);
          const specData = await specRes.json();
          const entry = specData.flavor_text_entries?.find(e => e.language.name === 'en');
          description = entry?.flavor_text?.replace(/\f/g, ' ') || '';
        }

        setForm({
          name: merged.name || '',
          description,
          height: merged.height ?? '',
          weight: merged.weight ?? '',
          base_experience: merged.base_experience ?? '',
          abilitiesRaw: abilityNames,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [id]);

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSave() {
    const abilities = form.abilitiesRaw
      .split(',')
      .map(a => ({ ability: { name: a.trim().toLowerCase() } }))
      .filter(a => a.ability.name);

    const updates = {
      name: form.name.toLowerCase(),
      description: form.description,
      height: Number(form.height),
      weight: Number(form.weight),
      base_experience: Number(form.base_experience),
      abilities,
    };

    if (isCustom) {
      updateCustomPokemon(id, updates);
    } else {
      saveEdit(Number(id), updates); // API pokemon IDs are numbers
    }

    navigate(`/pokemon/${id}`);
  }

  if (loading) return <p style={{ textAlign: 'center' }}>Loading...</p>;

  return (
    <div style={{ padding: '24px', maxWidth: '500px', margin: '0 auto' }}>
      <button onClick={() => navigate(-1)}>&larr; Back</button>
      <h1 style={{ marginTop: '16px', textTransform: 'capitalize' }}>Edit {form.name}</h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
        {[
          ['Name', 'name', 'text'],
          ['Description', 'description', 'text'],
          ['Height (dm)', 'height', 'number'],
          ['Weight (hg)', 'weight', 'number'],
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
              style={{ display: 'block', width: '100%', marginTop: '4px', padding: '6px' }}
            />
          </label>
        ))}

        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={handleSave}>Save Changes</button>
          <button onClick={() => navigate(-1)}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default EditPokemon;