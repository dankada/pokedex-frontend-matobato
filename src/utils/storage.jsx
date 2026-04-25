const CUSTOM_KEY = 'pokedex_custom';
const EDITED_KEY = 'pokedex_edited';
const DELETED_KEY = 'pokedex_deleted';

// --- Custom Pokémon (user-added) ---
export function getCustomPokemon() {
  return JSON.parse(localStorage.getItem(CUSTOM_KEY) || '[]');
}

export function addCustomPokemon(pokemon) {
  const list = getCustomPokemon();
  const newEntry = {
    ...pokemon,
    id: `custom_${Date.now()}`,
    isCustom: true,
    sprites: pokemon.sprites || { front_default: pokemon.sprite || null },
  };
  list.push(newEntry);
  localStorage.setItem(CUSTOM_KEY, JSON.stringify(list));
  return newEntry;
}

export function updateCustomPokemon(id, updates) {
  const list = getCustomPokemon().map(p =>
    p.id === id ? { ...p, ...updates } : p
  );
  localStorage.setItem(CUSTOM_KEY, JSON.stringify(list));
}

export function deleteCustomPokemon(id) {
  const list = getCustomPokemon().filter(p => p.id !== id);
  localStorage.setItem(CUSTOM_KEY, JSON.stringify(list));
}

// --- Edits to API Pokémon ---
export function getEdits() {
  return JSON.parse(localStorage.getItem(EDITED_KEY) || '{}');
}

export function saveEdit(id, updates) {
  const edits = getEdits();
  edits[id] = { ...(edits[id] || {}), ...updates };
  localStorage.setItem(EDITED_KEY, JSON.stringify(edits));
}

// --- Deleted API Pokémon ---
export function getDeletedIds() {
  return JSON.parse(localStorage.getItem(DELETED_KEY) || '[]');
}

export function markDeleted(id) {
  const deleted = getDeletedIds();
  if (!deleted.includes(id)) {
    deleted.push(id);
    localStorage.setItem(DELETED_KEY, JSON.stringify(deleted));
  }
  // Also clear any edits for it
  const edits = getEdits();
  delete edits[id];
  localStorage.setItem(EDITED_KEY, JSON.stringify(edits));
}