(function (root, factory) {
  const api = factory();

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }

  root.pokedexUtils = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function normalizeQuery(value) {
    return String(value || '').trim().toLowerCase();
  }

  function filterPokemonByQueryAndType(pokemonList, query, selectedType) {
    const normalizedQuery = normalizeQuery(query);

    return pokemonList.filter((pokemon) => {
      const matchesQuery =
        pokemon.name.toLowerCase().includes(normalizedQuery) ||
        String(pokemon.id).includes(normalizedQuery);
      const matchesType = selectedType === 'all' || pokemon.types.includes(selectedType);
      return matchesQuery && matchesType;
    });
  }

  function getGenerationConfig(generation) {
    const generationMap = {
      all: [
        { id: 1, label: 'Geração 1', endpoint: 'https://pokeapi.co/api/v2/generation/1' },
        { id: 2, label: 'Geração 2', endpoint: 'https://pokeapi.co/api/v2/generation/2' },
        { id: 3, label: 'Geração 3', endpoint: 'https://pokeapi.co/api/v2/generation/3' },
        { id: 4, label: 'Geração 4', endpoint: 'https://pokeapi.co/api/v2/generation/4' },
        { id: 5, label: 'Geração 5', endpoint: 'https://pokeapi.co/api/v2/generation/5' },
        { id: 6, label: 'Geração 6', endpoint: 'https://pokeapi.co/api/v2/generation/6' },
        { id: 7, label: 'Geração 7', endpoint: 'https://pokeapi.co/api/v2/generation/7' },
        { id: 8, label: 'Geração 8', endpoint: 'https://pokeapi.co/api/v2/generation/8' },
        { id: 9, label: 'Geração 9', endpoint: 'https://pokeapi.co/api/v2/generation/9' }
      ],
      '1': { id: 1, label: 'Geração 1', endpoint: 'https://pokeapi.co/api/v2/generation/1' },
      '2': { id: 2, label: 'Geração 2', endpoint: 'https://pokeapi.co/api/v2/generation/2' },
      '3': { id: 3, label: 'Geração 3', endpoint: 'https://pokeapi.co/api/v2/generation/3' },
      '4': { id: 4, label: 'Geração 4', endpoint: 'https://pokeapi.co/api/v2/generation/4' },
      '5': { id: 5, label: 'Geração 5', endpoint: 'https://pokeapi.co/api/v2/generation/5' },
      '6': { id: 6, label: 'Geração 6', endpoint: 'https://pokeapi.co/api/v2/generation/6' },
      '7': { id: 7, label: 'Geração 7', endpoint: 'https://pokeapi.co/api/v2/generation/7' },
      '8': { id: 8, label: 'Geração 8', endpoint: 'https://pokeapi.co/api/v2/generation/8' },
      '9': { id: 9, label: 'Geração 9', endpoint: 'https://pokeapi.co/api/v2/generation/9' }
    };

    return generationMap[generation] || generationMap['1'];
  }

  return {
    normalizeQuery,
    filterPokemonByQueryAndType,
    getGenerationConfig
  };
});
