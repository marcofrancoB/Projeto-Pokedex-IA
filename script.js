const grid = document.getElementById('pokemonGrid');
const searchInput = document.getElementById('searchInput');
const typeFilter = document.getElementById('typeFilter');
const generationFilter = document.getElementById('generationFilter');
const generationButtons = document.querySelectorAll('.gen-button');
const status = document.getElementById('status');
const modal = document.getElementById('modal');
const modalContent = document.getElementById('modalContent');
const closeModal = document.getElementById('closeModal');
const pokedexDisplay = document.getElementById('pokedexDisplay');
const pokedexConsole = document.getElementById('pokedexConsole');
const statusBarMode = document.getElementById('statusBarMode');
const bootScreen = document.getElementById('bootScreen');

let allPokemon = [];
let filteredPokemon = [];
let currentGeneration = 'all';

const typeColors = {
  normal: '#a8a77a',
  fire: '#ee8130',
  water: '#6390f0',
  electric: '#f7d02c',
  grass: '#7ac74c',
  ice: '#96d9d6',
  fighting: '#c22e28',
  poison: '#a33ea1',
  ground: '#e2bf65',
  flying: '#a98ff3',
  psychic: '#f95587',
  bug: '#a6b91a',
  rock: '#b6a136',
  ghost: '#735797',
  dragon: '#6f35fc',
  dark: '#705746',
  steel: '#b7b7ce',
  fairy: '#d685ad'
};

function applyTheme(theme) {
  document.body.dataset.theme = theme;
  localStorage.setItem('pokedex-theme', theme);
}

function initTheme() {
  const savedTheme = localStorage.getItem('pokedex-theme');
  applyTheme(savedTheme === 'light' ? 'light' : 'dark');
}

async function loadPokemon() {
  status.textContent = 'Carregando Pokémon...';

  try {
    const config = pokedexUtils.getGenerationConfig(currentGeneration);
    const configs = Array.isArray(config) ? config : [config];

    const speciesArrays = await Promise.all(
      configs.map(async (item) => {
        const response = await fetch(item.endpoint);
        const data = await response.json();
        return data.pokemon_species || [];
      })
    );

    const speciesList = [...new Map(
      speciesArrays.flat().map((entry) => [entry.name, entry])
    ).values()];

    const details = await Promise.all(
      speciesList.map(async (entry) => {
        const speciesResponse = await fetch(entry.url);
        const speciesData = await speciesResponse.json();
        const pokemonUrl = speciesData.varieties?.find((item) => item.is_default)?.pokemon?.url || speciesData.varieties?.[0]?.pokemon?.url;

        if (!pokemonUrl) {
          return null;
        }

        const pokemonResponse = await fetch(pokemonUrl);
        const pokemonData = await pokemonResponse.json();
        const flavorTextEntry = speciesData.flavor_text_entries?.find((item) => item.language.name === 'en');

        return {
          id: pokemonData.id,
          name: pokemonData.name,
          image: pokemonData.sprites.other['official-artwork']?.front_default || pokemonData.sprites.front_default,
          types: pokemonData.types.map((item) => item.type.name),
          height: (pokemonData.height / 10).toFixed(1),
          weight: (pokemonData.weight / 10).toFixed(1),
          abilities: pokemonData.abilities.map((item) => item.ability.name.replace(/-/g, ' ')),
          stats: pokemonData.stats.map((item) => ({
            name: item.stat.name.replace(/-/g, ' '),
            value: item.base_stat
          })),
          description: flavorTextEntry ? flavorTextEntry.flavor_text.replace(/\n|\f/g, ' ') : 'Sem descrição disponível.'
        };
      })
    );

    const validDetails = details.filter(Boolean);

    allPokemon = validDetails.sort((a, b) => a.id - b.id);
    populateTypeFilter();
    renderPokemon();
    const statusLabel = currentGeneration === 'all' ? 'Todas as gerações' : pokedexUtils.getGenerationConfig(currentGeneration).label;
    status.textContent = `${allPokemon.length} Pokémon carregados de ${statusLabel}.`;
    pokedexConsole.dataset.generation = currentGeneration;
    if (statusBarMode) {
      statusBarMode.textContent = currentGeneration === 'all' ? 'ALL GEN' : `GEN ${pokedexUtils.getGenerationConfig(currentGeneration).id}`;
    }
    pokedexDisplay.innerHTML = `
      <div class="pokedex-empty">
        <div class="pokedex-empty__circle"></div>
        <p>Selecione um Pokémon<br />para ver seu perfil aqui.</p>
      </div>
    `;
  } catch (error) {
    console.error(error);
    status.textContent = 'Não foi possível carregar os dados. Verifique sua conexão.';
  }
}

function populateTypeFilter() {
  const types = [...new Set(allPokemon.flatMap((pokemon) => pokemon.types))].sort();
  typeFilter.innerHTML = '<option value="all">Todos os tipos</option>';

  types.forEach((type) => {
    const option = document.createElement('option');
    option.value = type;
    option.textContent = type;
    typeFilter.appendChild(option);
  });
}

function renderPokemon() {
  filteredPokemon = pokedexUtils.filterPokemonByQueryAndType(allPokemon, searchInput.value, typeFilter.value);

  if (!filteredPokemon.length) {
    grid.innerHTML = '<p class="status">Nenhum Pokémon encontrado para essa busca.</p>';
    return;
  }

  grid.innerHTML = filteredPokemon
    .map(
      (pokemon) => `
        <article class="card" data-id="${pokemon.id}">
          <div class="card-top">
            <span class="poke-id">#${String(pokemon.id).padStart(3, '0')}</span>
            <span class="poke-id">${pokemon.height}m</span>
          </div>
          <h2 class="poke-name">${pokemon.name}</h2>
          <div class="artwork">
            <div class="artwork-bg"></div>
            <img class="poke-image" src="${pokemon.image}" alt="${pokemon.name}" />
          </div>
          <div class="type-row">
            ${pokemon.types
              .map(
                (type) => `<span class="type-badge" style="background:${typeColors[type] || '#777'}">${type}</span>`
              )
              .join('')}
          </div>
        </article>
      `
    )
    .join('');

  document.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('click', () => {
      const pokemon = allPokemon.find((item) => item.id === Number(card.dataset.id));
      if (pokemon) {
        showFeaturedPokemon(pokemon);
        showModal(Number(card.dataset.id));
      }
    });
  });
}

function showFeaturedPokemon(pokemon) {
  if (!pokemon) return;

  pokedexConsole.dataset.generation = currentGeneration;
  pokedexDisplay.innerHTML = `
    <div class="pokedex-card">
      <img src="${pokemon.image}" alt="${pokemon.name}" />
      <div>
        <div class="pokedex-card__id">#${String(pokemon.id).padStart(3, '0')}</div>
        <h3>${pokemon.name}</h3>
        <p>${pokemon.description}</p>
        <div class="pokedex-card__meta">
          ${pokemon.types
            .map(
              (type) => `<span class="type-badge" style="background:${typeColors[type] || '#777'}">${type}</span>`
            )
            .join('')}
        </div>
      </div>
    </div>
  `;
}

function showModal(id) {
  const pokemon = allPokemon.find((item) => item.id === id);
  if (!pokemon) return;

  showFeaturedPokemon(pokemon);

  modalContent.innerHTML = `
    <div class="modal-head">
      <img src="${pokemon.image}" alt="${pokemon.name}" />
      <div>
        <p class="poke-id">#${String(pokemon.id).padStart(3, '0')}</p>
        <h2 class="modal-title">${pokemon.name}</h2>
        <p class="modal-meta">Altura: ${pokemon.height}m · Peso: ${pokemon.weight}kg</p>
        <div class="type-row">
          ${pokemon.types
            .map(
              (type) => `<span class="type-badge" style="background:${typeColors[type] || '#777'}">${type}</span>`
            )
            .join('')}
        </div>
      </div>
    </div>
    <p>${pokemon.description}</p>
    <h3>Habilidades</h3>
    <p>${pokemon.abilities.join(', ')}</p>
    <h3>Estatísticas</h3>
    <div class="stats-list">
      ${pokemon.stats
        .map(
          (stat) => `
            <div class="stat-row">
              <strong>${stat.name}</strong>
              <div class="stat-bar"><span style="width:${Math.min(stat.value, 255) / 2.55}%"></span></div>
              <span>${stat.value}</span>
            </div>
          `
        )
        .join('')}
    </div>
  `;

  modal.classList.remove('hidden');
}

searchInput.addEventListener('input', renderPokemon);
typeFilter.addEventListener('change', renderPokemon);

generationFilter.addEventListener('change', async () => {
  currentGeneration = generationFilter.value;
  updateGenerationButtons();
  await loadPokemon();
});

generationButtons.forEach((button) => {
  button.addEventListener('click', async () => {
    currentGeneration = button.dataset.gen;
    generationFilter.value = currentGeneration;
    updateGenerationButtons();
    await loadPokemon();
  });
});

closeModal.addEventListener('click', () => modal.classList.add('hidden'));
modal.addEventListener('click', (event) => {
  if (event.target === modal) {
    modal.classList.add('hidden');
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    modal.classList.add('hidden');
  }
});

function updateGenerationButtons() {
  generationButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.gen === currentGeneration);
  });
}

function startBootAnimation() {
  window.setTimeout(() => {
    bootScreen?.classList.add('is-hidden');
  }, 1000);
}

initTheme();
startBootAnimation();
loadPokemon();
