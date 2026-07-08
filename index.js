const pokedexContainer = document.getElementById('pokedex-container');
const pokemonIdEl = document.getElementById('pokemon-id');
const pokemonNameEl = document.getElementById('pokemon-name');
const pokemonHeightEl = document.getElementById('pokemon-height');
const pokemonWeightEl = document.getElementById('pokemon-weight');
const pokemonTypesEl = document.getElementById('pokemon-types');
const japaneseNameEl = document.getElementById('japanese-name');
const topNavEl = document.getElementById('top-nav');
const bgmAudio = document.getElementById('bgm-audio');
const muteButton = document.getElementById('mute-button');
const clickAudio = document.getElementById('click-audio');
const correctAnswerAudio = document.getElementById('correct-answer-audio');
const levelUpAudio = document.getElementById('level-up-audio');
const bodyEl = document.querySelector('body');

const upArrow = document.getElementById('up-arrow');
const downArrow = document.getElementById('down-arrow');
const numberListEl = document.getElementById('pokemon-number-list');
const searchForm = document.getElementById('search-form');
const nameInput = document.getElementById('name-input');
const teamBuilderButton = document.querySelector('.btn-team-builder');

const teamBuilderView = document.getElementById('team-builder-view');
const gameView = document.getElementById('game-view');
const loaderOverlay = document.getElementById('loader-overlay');

const customAlertOverlay = document.getElementById('custom-alert-overlay');
const customAlertMessage = document.getElementById('custom-alert-message');
const customAlertOkBtn = document.getElementById('custom-alert-ok-btn');

let isInitialLoad = true;
let currentPokemonId = 1;
let isAnimating = false;
let team = [];
let currentPokemonData = null;
const MAX_POKEMON = 1025;
const typeColors = { grass: '#78C850', fire: '#F08030', water: '#6890F0', electric: '#F8D030', ice: '#98D8D8', fighting: '#C03028', poison: '#A040A0', ground: '#E0C068', flying: '#A890F0', psychic: '#F85888', bug: '#A8B820', rock: '#B8A038', ghost: '#705898', dragon: '#7038F8', dark: '#705848', steel: '#B8B8D0', fairy: '#EE99AC', normal: '#A8A878' };
const POKEMON_TYPE_ICONS = { normal: 'https://cdn.jsdelivr.net/gh/duiker101/pokemon-type-svg-icons/icons/normal.svg', fire: 'https://cdn.jsdelivr.net/gh/duiker101/pokemon-type-svg-icons/icons/fire.svg', water: 'https://cdn.jsdelivr.net/gh/duiker101/pokemon-type-svg-icons/icons/water.svg', electric: 'https://cdn.jsdelivr.net/gh/duiker101/pokemon-type-svg-icons/icons/electric.svg', grass: 'https://cdn.jsdelivr.net/gh/duiker101/pokemon-type-svg-icons/icons/grass.svg', ice: 'https://cdn.jsdelivr.net/gh/duiker101/pokemon-type-svg-icons/icons/ice.svg', fighting: 'https://cdn.jsdelivr.net/gh/duiker101/pokemon-type-svg-icons/icons/fighting.svg', poison: 'https://cdn.jsdelivr.net/gh/duiker101/pokemon-type-svg-icons/icons/poison.svg', ground: 'https://cdn.jsdelivr.net/gh/duiker101/pokemon-type-svg-icons/icons/ground.svg', flying: 'https://cdn.jsdelivr.net/gh/duiker101/pokemon-type-svg-icons/icons/flying.svg', psychic: 'https://cdn.jsdelivr.net/gh/duiker101/pokemon-type-svg-icons/icons/psychic.svg', bug: 'https://cdn.jsdelivr.net/gh/duiker101/pokemon-type-svg-icons/icons/bug.svg', rock: 'https://cdn.jsdelivr.net/gh/duiker101/pokemon-type-svg-icons/icons/rock.svg', ghost: 'https://cdn.jsdelivr.net/gh/duiker101/pokemon-type-svg-icons/icons/ghost.svg', dragon: 'https://cdn.jsdelivr.net/gh/duiker101/pokemon-type-svg-icons/icons/dragon.svg', dark: 'https://cdn.jsdelivr.net/gh/duiker101/pokemon-type-svg-icons/icons/dark.svg', steel: 'https://cdn.jsdelivr.net/gh/duiker101/pokemon-type-svg-icons/icons/steel.svg', fairy: 'https://cdn.jsdelivr.net/gh/duiker101/pokemon-type-svg-icons/icons/fairy.svg' };
const BGM_TRACKS = [
    { src: 'https://vgmsite.com/soundtracks/pokemon-game-boy-sound-collection/yrqdygyo/102-opening.mp3', requiredLevel: 1 },
    { src: 'https://vgmsite.com/soundtracks/pokemon-x-y/vjcutkms/1-02%20-%20Title%20Screen.mp3', requiredLevel: 5 },
    { src: 'https://vgmsite.com/soundtracks/pokemon-omega-ruby-alpha-sapphire/jfrltnrr/1-02.%20Title%20Screen%20~Main%20Theme~.mp3', requiredLevel: 10 }
];


// --- Custom Alert Logic ---
const showAlert = (message) => { customAlertMessage.textContent = message; customAlertOverlay.classList.add('active'); };
customAlertOkBtn.addEventListener('click', () => { customAlertOverlay.classList.remove('active'); playClickSound(); });

function getBestSpriteUrl(pData) { const sprites = pData.sprites; const name = pData.name; const sources = [ sprites.versions['generation-v']['black-white'].animated.front_default, `https://play.pokemonshowdown.com/sprites/gen5ani/${name}.gif`, sprites.other.showdown.front_default, sprites.front_default, sprites.other.home.front_default, sprites.other['official-artwork'].front_default, ]; return sources.find(source => source); }
const playClickSound = () => { clickAudio.currentTime = 0; clickAudio.volume = 0.5; clickAudio.play().catch(e => {}); };

const fetchPokemonData = async (identifier, direction = 'next') => {
    if (isAnimating || (!isInitialLoad && currentPokemonId == identifier)) return;
    if (isInitialLoad) {
        try {
            const [pokemonRes, speciesRes] = await Promise.all([fetch(`https://pokeapi.co/api/v2/pokemon/${identifier}`), fetch(`https://pokeapi.co/api/v2/pokemon-species/${identifier}`)]);
            if (!pokemonRes.ok || !speciesRes.ok) throw new Error('Initial Pokémon not found.');
            const pokemonData = await pokemonRes.json();
            const speciesData = await speciesRes.json();
            currentPokemonData = pokemonData;
            updateUI(pokemonData, speciesData, document.getElementById('pokemon-sprite'));
            const spriteEl = document.getElementById('pokemon-sprite');
            spriteEl.onload = () => { bodyEl.classList.add('app-ready'); isInitialLoad = false; };
            spriteEl.onerror = () => { showAlert('Failed to load sprite. App will continue.'); bodyEl.classList.add('app-ready'); isInitialLoad = false; }
        } catch (error) { showAlert(error.message); bodyEl.classList.add('app-ready'); isInitialLoad = false; }
        return;
    }
    isAnimating = true;
    try {
        const [pokemonRes, speciesRes] = await Promise.all([fetch(`https://pokeapi.co/api/v2/pokemon/${identifier}`), fetch(`https://pokeapi.co/api/v2/pokemon-species/${identifier}`)]);
        if (!pokemonRes.ok || !speciesRes.ok) throw new Error('Pokémon not found.');
        const pokemonData = await pokemonRes.json();
        const speciesData = await speciesRes.json();
        currentPokemonData = pokemonData;
        let currentSprite = document.getElementById('pokemon-sprite');
        let nextSprite = document.getElementById('pokemon-sprite-next');
        nextSprite.src = getBestSpriteUrl(pokemonData);
        nextSprite.onload = () => {
            let spriteOutClass, spriteInClass, infoOutClass, infoInClass;
            if (direction === 'next') { spriteOutClass = 'anim-sprite-out-right'; spriteInClass = 'anim-sprite-in-left'; infoOutClass = 'anim-info-out-right'; infoInClass = 'anim-info-in-left'; } else { spriteOutClass = 'anim-sprite-out-left'; spriteInClass = 'anim-sprite-in-right'; infoOutClass = 'anim-info-out-left'; infoInClass = 'anim-info-in-right'; }
            const infoPanel = document.querySelector('.info-panel');
            infoPanel.classList.add(infoOutClass);
            currentSprite.classList.add(spriteOutClass);
            setTimeout(() => {
                updateUI(pokemonData, speciesData);
                infoPanel.classList.remove(infoOutClass); infoPanel.classList.add(infoInClass);
                currentSprite.id = 'pokemon-sprite-next'; nextSprite.id = 'pokemon-sprite';
                currentSprite.className = ''; nextSprite.className = '';
                nextSprite.classList.add(spriteInClass);
                setTimeout(() => { infoPanel.classList.remove(infoInClass); nextSprite.classList.remove(spriteInClass); isAnimating = false; }, 500);
            }, 250);
        };
        nextSprite.onerror = () => { isAnimating = false; showAlert('Error loading sprite.'); };
    } catch (error) { showAlert(error.message); isAnimating = false; }
};

const updateUI = (pData, sData, spriteEl = null) => { currentPokemonId = pData.id; const primaryTypeName = pData.types[0].type.name; const primaryTypeColor = typeColors[primaryTypeName] || '#A8A878'; pokedexContainer.style.setProperty('--bg-color', primaryTypeColor); pokemonIdEl.textContent = `#${String(pData.id).padStart(3, '0')}`; pokemonNameEl.textContent = pData.name; if (spriteEl) spriteEl.src = getBestSpriteUrl(pData); const japaneseNameObj = sData.names.find(name => name.language.name === 'ja-Hrkt'); japaneseNameEl.textContent = japaneseNameObj ? japaneseNameObj.name : ''; const heightM = pData.height / 10; const totalInches = heightM * 39.3701; const feet = Math.floor(totalInches / 12); const inches = Math.round(totalInches % 12); pokemonHeightEl.textContent = `${heightM}m ( ${feet}' ${inches}" )`; const weightKg = pData.weight / 10; const weightLbs = (weightKg * 2.20462).toFixed(1); pokemonWeightEl.textContent = `${weightKg}kg ( ${weightLbs} lbs. )`; pokemonTypesEl.innerHTML = ''; pData.types.forEach(typeInfo => { const typeName = typeInfo.type.name; const tag = document.createElement('span'); tag.className = 'tag type-tag'; const icon = document.createElement('img'); icon.src = POKEMON_TYPE_ICONS[typeName]; icon.alt = typeName; tag.appendChild(icon); tag.append(typeName); pokemonTypesEl.appendChild(tag); }); if (!isInitialLoad && pData.cries && pData.cries.latest) { const cry = new Audio(pData.cries.latest); cry.volume = 0.3; cry.play().catch(e => {}); } updateActiveNumberInList(pData.id); };
const populateNumberList = () => { const fragment = document.createDocumentFragment(); for (let i = 1; i <= MAX_POKEMON; i++) { const li = document.createElement('li'); li.className = 'number-item'; li.textContent = i; li.dataset.id = i; li.addEventListener('click', () => { playClickSound(); if (currentPokemonId !== i) { const direction = i > currentPokemonId ? 'next' : 'prev'; fetchPokemonData(i, direction); } }); fragment.appendChild(li); } numberListEl.appendChild(fragment); };
const updateActiveNumberInList = (id) => { const currentActive = numberListEl.querySelector('.active'); if (currentActive) currentActive.classList.remove('active'); const newActive = numberListEl.querySelector(`.number-item[data-id="${id}"]`); if (newActive) { newActive.classList.add('active'); newActive.scrollIntoView({ block: 'center', behavior: 'smooth' }); } updateTopNavActiveState(id); };
const populateTopNav = () => { let navHTML = '<span class="top-nav-arrow" id="prev-range"><</span>'; for (let i = 0; i < MAX_POKEMON; i += 100) { const rangeStart = i + 1; navHTML += `<span class="top-nav-range" data-range="${rangeStart}">${rangeStart}</span>`; } navHTML += '<span class="top-nav-arrow" id="next-range">></span>'; topNavEl.innerHTML = navHTML; };
const updateTopNavActiveState = (id) => { const currentActive = topNavEl.querySelector('.active'); if (currentActive) currentActive.classList.remove('active'); const rangeStart = Math.floor((id - 1) / 100) * 100 + 1; const newActive = topNavEl.querySelector(`.top-nav-range[data-range="${rangeStart}"]`); if (newActive) newActive.classList.add('active'); };

searchForm.addEventListener('submit', async (e) => { e.preventDefault(); const searchTerm = nameInput.value.toLowerCase().trim(); if (!searchTerm || isAnimating) return; playClickSound(); try { const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${searchTerm}`); if (!res.ok) throw new Error('Pokémon not found.'); const data = await res.json(); const newId = data.id; if (newId === currentPokemonId) return; const direction = newId > currentPokemonId ? 'next' : 'prev'; fetchPokemonData(newId, direction); nameInput.value = ''; } catch (error) { showAlert(error.message); } });
upArrow.addEventListener('click', () => { playClickSound(); if (currentPokemonId > 1) fetchPokemonData(currentPokemonId - 1, 'prev'); });
downArrow.addEventListener('click', () => { playClickSound(); if (currentPokemonId < MAX_POKEMON) fetchPokemonData(currentPokemonId + 1, 'next'); });
topNavEl.addEventListener('click', (e) => { const target = e.target.closest('.top-nav-range, .top-nav-arrow'); if (!target) return; playClickSound(); let newId = currentPokemonId; if (target.matches('.top-nav-range')) { newId = parseInt(target.dataset.range, 10); } else if (target.id === 'prev-range') { newId = Math.max(1, currentPokemonId - 100); } else if (target.id === 'next-range') { newId = Math.min(MAX_POKEMON, currentPokemonId + 100); } if (newId !== currentPokemonId) { const direction = newId > currentPokemonId ? 'next' : 'prev'; fetchPokemonData(newId, direction); } });
muteButton.addEventListener('click', () => { playClickSound(); bgmAudio.muted = !bgmAudio.muted; muteButton.innerHTML = bgmAudio.muted ? '<i class="fas fa-volume-off"></i>' : '<i class="fas fa-volume-up"></i>'; });

// ===================================================================================
// --- FULLY RESTORED: Team Builder Logic ---
// ===================================================================================
const addTeamButton = document.querySelector('.btn-add');
const teamSlotElements = document.querySelectorAll('.team-slot');
const updateTeamSlotsUI = () => { teamSlotElements.forEach((slot, index) => { slot.innerHTML = ''; slot.classList.remove('occupied'); const member = team[index]; if (member) { slot.classList.add('occupied'); const teamSprite = document.createElement('img'); teamSprite.src = member.spriteUrl; teamSprite.className = 'team-slot-sprite'; teamSprite.alt = member.name; slot.appendChild(teamSprite); const removeBtn = document.createElement('button'); removeBtn.className = 'remove-team-member-btn'; removeBtn.onclick = (e) => { e.stopPropagation(); playClickSound(); team.splice(index, 1); updateTeamSlotsUI(); }; slot.appendChild(removeBtn); } }); };
addTeamButton.addEventListener('click', () => { playClickSound(); if (!currentPokemonData) return; if (team.length >= 6) { showAlert('Your team is already full!'); return; } const isAlreadyInTeam = team.some(member => member.id === currentPokemonData.id); if (isAlreadyInTeam) { showAlert(`${currentPokemonData.name} is already on your team.`); return; } team.push({ id: currentPokemonData.id, name: currentPokemonData.name, spriteUrl: getBestSpriteUrl(currentPokemonData), types: currentPokemonData.types.map(t => t.type) }); updateTeamSlotsUI(); });
teamBuilderButton.addEventListener('click', () => { playClickSound(); pokedexContainer.classList.add('hidden'); teamBuilderView.classList.add('active'); displayTeam(); });
async function displayTeam() { teamBuilderView.innerHTML = ''; const layoutContainer = document.createElement('div'); layoutContainer.className = 'team-builder-layout'; layoutContainer.innerHTML = `<div class="team-builder-header"><button id="back-to-pokedex-btn" class="btn">← Back To Pokédex</button><h1>Team Builder</h1></div><div id="team-roster-column" class="team-roster-column"></div><div id="team-details-column" class="team-details-column"></div><div id="team-weakness-column" class="team-weakness-column"></div>`; teamBuilderView.appendChild(layoutContainer); layoutContainer.querySelector('#back-to-pokedex-btn').addEventListener('click', () => { playClickSound(); pokedexContainer.classList.remove('hidden'); teamBuilderView.classList.remove('active'); teamBuilderView.style.setProperty('--bg-color', '#F08030'); }); const rosterCol = layoutContainer.querySelector('#team-roster-column'); const detailsCol = layoutContainer.querySelector('#team-details-column'); const weaknessCol = layoutContainer.querySelector('#team-weakness-column'); if (team.length === 0) { detailsCol.innerHTML = '<p class="empty-team-message">Your team is empty. Go back and add some Pokémon!</p>'; rosterCol.innerHTML = '<p class="empty-roster-message">No Pokémon</p>'; weaknessCol.innerHTML = ''; return; } team.forEach((member) => { const rosterItem = document.createElement('div'); rosterItem.className = 'roster-item'; rosterItem.dataset.id = member.id; rosterItem.innerHTML = `<img src="${member.spriteUrl}" alt="${member.name}" class="roster-sprite"><span class="roster-name">${member.name}</span><div class="roster-types">${member.types.map(type => `<img src="${POKEMON_TYPE_ICONS[type.name]}" alt="${type.name}" class="roster-type-icon">`).join('')}</div>`; rosterItem.onclick = () => { playClickSound(); document.querySelectorAll('.roster-item.active').forEach(el => el.classList.remove('active')); rosterItem.classList.add('active'); createTeambuilderCard(member, detailsCol, weaknessCol); }; rosterCol.appendChild(rosterItem); }); if (rosterCol.querySelector('.roster-item')) { rosterCol.querySelector('.roster-item').click(); } }
async function createTeambuilderCard(member, detailsContainer, weaknessContainer) { detailsContainer.innerHTML = '<div class="loader">Loading...</div>'; weaknessContainer.innerHTML = '<div class="loader">Loading...</div>'; try { const pDataRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${member.id}`); if (!pDataRes.ok) throw new Error('Failed to fetch Pokémon data.'); const pData = await pDataRes.json(); const primaryTypeName = pData.types[0].type.name; const primaryTypeColor = typeColors[primaryTypeName] || '#A8A878'; teamBuilderView.style.setProperty('--bg-color', primaryTypeColor); const moveFetchPromises = pData.moves.slice(0, 4).map(moveInfo => fetch(moveInfo.move.url).then(res => res.json())); const moveDetailsList = await Promise.all(moveFetchPromises); let detailsHTML = `<div class="details-identity"><img src="${getBestSpriteUrl(pData)}" alt="${pData.name}" class="details-sprite"><h2 class="details-name">${pData.name}</h2><div class="tag-container">${pData.types.map(typeInfo => `<span class="tag type-tag"><img src="${POKEMON_TYPE_ICONS[typeInfo.type.name]}" alt="${typeInfo.type.name}">${typeInfo.type.name}</span>`).join('')}</div></div><div class="details-stats"><h3>Base Statistics</h3><div class="stats-grid">${pData.stats.map(stat => `<span class="stat-label">${stat.stat.name.replace('special-','Sp. ').replace(/-/g,' ')}</span><div class="bar-container"><div class="stat-bar" style="width: ${Math.min(100, (stat.base_stat / 200) * 100)}%; background-color: ${getStatColor(stat.base_stat)};"></div></div><span class="stat-value">${stat.base_stat}</span>`).join('')}</div></div><div class="details-moves"><h3>Sample Moveset</h3><div class="moves-grid">${moveDetailsList.map(move => `<div class="move-slot"><span class="move-type" style="background-color:${typeColors[move.type.name] || '#A8A878'}">${move.type.name}</span><span class="move-name">${move.name.replace(/-/g, ' ')}</span><span class="move-power">Pow: ${move.power || '---'}</span><span class="move-accuracy">Acc: ${move.accuracy || '---'}</span></div>`).join('')}</div></div>`; detailsContainer.innerHTML = detailsHTML; const typeChart = await calculateTypeEffectiveness(pData.types.map(t => t.type.url)); let weaknessHTML = `<h3>Type Matchups</h3><div class="types-grid">`; for (const typeName in typeChart) { const multiplier = typeChart[typeName]; let effectClass = 'normal'; if (multiplier > 1) effectClass = 'super'; if (multiplier < 1) effectClass = 'resist'; if (multiplier === 0) effectClass = 'immune'; weaknessHTML += `<div class="type-cell ${effectClass}"><img src="${POKEMON_TYPE_ICONS[typeName]}" class="roster-type-icon"><span class="type-cell-multiplier">x${multiplier}</span></div>`; } weaknessHTML += `</div>`; weaknessContainer.innerHTML = weaknessHTML; } catch (error) { showAlert(`Error: ${error.message}`); detailsContainer.innerHTML = `<p class="empty-team-message">Could not load Pokémon details.</p>`; weaknessContainer.innerHTML = ''; } }
const getStatColor = (value) => { if (value >= 150) return '#e52121'; if (value >= 110) return '#ff7d2e'; if (value >= 90) return '#ffdd57'; if (value >= 60) return '#a0e515'; return '#22b937'; };
async function calculateTypeEffectiveness(typeUrls) { const allTypes = Object.keys(typeColors); let effectiveness = {}; allTypes.forEach(t => effectiveness[t] = 1); const typeResponses = await Promise.all(typeUrls.map(url => fetch(url).then(res => res.json()))); for (const typeData of typeResponses) { typeData.damage_relations.double_damage_from.forEach(t => { if(effectiveness[t.name] !== undefined) effectiveness[t.name] *= 2 }); typeData.damage_relations.half_damage_from.forEach(t => { if(effectiveness[t.name] !== undefined) effectiveness[t.name] *= 0.5 }); typeData.damage_relations.no_damage_from.forEach(t => { if(effectiveness[t.name] !== undefined) effectiveness[t.name] *= 0 }); } return effectiveness; }

// ===================================================================================
// --- Guessing Game Logic ---
// ===================================================================================

const startGameBtn = document.getElementById('start-game-btn');
let highScore = 0, currentStreak = 0, playerLevel = 1, playerExp = 0, expToNextLevel = 100, availableHints = 0;
let correctPokemonName = '', isGameLoading = false, isRoundOver = false;

function loadPlayerData() { highScore = parseInt(localStorage.getItem('pokemon_highScore')) || 0; playerLevel = parseInt(localStorage.getItem('pokemon_playerLevel')) || 1; playerExp = parseInt(localStorage.getItem('pokemon_playerExp')) || 0; availableHints = parseInt(localStorage.getItem('pokemon_availableHints')) || 0; expToNextLevel = calculateExpToNextLevel(playerLevel); }
function savePlayerData() { localStorage.setItem('pokemon_highScore', highScore); localStorage.setItem('pokemon_playerLevel', playerLevel); localStorage.setItem('pokemon_playerExp', playerExp); localStorage.setItem('pokemon_availableHints', availableHints); }
function calculateExpToNextLevel(level) { return Math.floor(100 * Math.pow(level, 1.5)); }

function addExp(amount) { playerExp += amount; if (playerExp >= expToNextLevel) { levelUp(); } savePlayerData(); updatePlayerStatsUI(); }
function levelUp() { levelUpAudio.currentTime = 0; levelUpAudio.volume = 0.4; levelUpAudio.play(); playerExp -= expToNextLevel; playerLevel++; expToNextLevel = calculateExpToNextLevel(playerLevel); let rewards = []; if (playerLevel % 2 === 0) { availableHints++; rewards.push("1 Hint Token"); } if (playerLevel === 5 || playerLevel === 10) { availableHints += 2; rewards.push("2 Bonus Hints"); } showAlert(`LEVEL UP! You are now Level ${playerLevel}!\n${rewards.length > 0 ? 'Rewards: ' + rewards.join(', ') : ''}`); updateBGM(true); savePlayerData(); }

function updateBGM(playNew = false) { const unlockedTracks = BGM_TRACKS.filter(track => playerLevel >= track.requiredLevel); if (unlockedTracks.length === 0) return; const randomTrack = unlockedTracks[Math.floor(Math.random() * unlockedTracks.length)]; if (playNew || !bgmAudio.src.includes(randomTrack.src)) { bgmAudio.src = randomTrack.src; bgmAudio.volume = 0.2; bgmAudio.play().catch(e => console.error("BGM play failed:", e)); } }

function displayGameView() {
    pokedexContainer.classList.add('hidden'); gameView.classList.add('active');
    // **ENHANCEMENT:** Added a Poké Ball to the game loader.
    gameView.innerHTML = `<div class="game-view-layout"><div class="game-view-header"><h1>Who's That Pokémon?</h1><button id="back-to-pokedex-from-game" class="btn">← Back To Pokédex</button></div><div class="player-stats-column" id="player-stats-column"></div><div class="game-area-column"><div id="game-loader" class="loader" style="display: none;"><div class="pokeball-rotator"></div><p>Loading next round...</p></div><div id="game-content"><div class="game-sprite-container"><img id="game-pokemon-sprite" src=""></div><div id="game-options-container" class="game-options-container"></div><p id="game-result-message"></p><div id="game-controls" class="game-controls"><button id="use-hint-btn" class="btn">Use Hint</button><button id="next-round-btn" class="btn" style="display: none;">Next Round</button></div></div></div></div>`;
    document.getElementById('back-to-pokedex-from-game').addEventListener('click', () => { gameView.classList.remove('active'); pokedexContainer.classList.remove('hidden'); playClickSound(); });
    document.getElementById('next-round-btn').addEventListener('click', () => { playClickSound(); startNewGameRound(); });
    document.getElementById('use-hint-btn').addEventListener('click', () => { playClickSound(); useHint(); });
    updatePlayerStatsUI(); startNewGameRound();
}

function updatePlayerStatsUI() { const statsContainer = document.getElementById('player-stats-column'); if (!statsContainer) return; const expPercent = (playerExp / expToNextLevel) * 100; statsContainer.innerHTML = `<h3>Player Stats</h3><div class="stat-item"><span class="stat-item-label">Level</span><span id="player-level" class="stat-item-value">${playerLevel}</span></div><div class="stat-item"><span class="stat-item-label">EXP</span><div class="exp-bar-container"><div class="exp-bar-fill" style="width: ${expPercent}%"></div><div class="exp-bar-text">${playerExp} / ${expToNextLevel}</div></div></div><hr><div class="stat-item"><span class="stat-item-label">Current Streak</span><span id="current-streak" class="stat-item-value">${currentStreak}</span></div><div class="stat-item"><span class="stat-item-label">High Score</span><span id="high-score" class="stat-item-value">${highScore}</span></div><hr><div class="stat-item">
<span class="stat-item-label">Hints Available</span><span id="available-hints" class="stat-item-value">${availableHints}</span></div>`; }

async function startNewGameRound() {
    if (isGameLoading) return; isGameLoading = true; isRoundOver = false;
    const gameContent = document.getElementById('game-content'); const gameLoader = document.getElementById('game-loader'); const optionsContainer = document.getElementById('game-options-container'); const gameSprite = document.getElementById('game-pokemon-sprite');
    gameContent.style.display = 'none'; gameLoader.style.display = 'flex';
    document.getElementById('next-round-btn').style.display = 'none';
    document.getElementById('use-hint-btn').disabled = (availableHints <= 0);
    document.getElementById('game-result-message').textContent = '';
    try {
        const randomIds = new Set(); while (randomIds.size < 4) { randomIds.add(Math.floor(Math.random() * MAX_POKEMON) + 1); }
        const ids = [...randomIds];
        const pokemonPromises = ids.map(id => fetch(`https://pokeapi.co/api/v2/pokemon/${id}`).then(res => res.json()));
        const pokemonDataArray = await Promise.all(pokemonPromises);
        const correctPokemon = pokemonDataArray[0]; correctPokemonName = correctPokemon.name;
        
        // **FIX:** Wait for the sprite to load before showing the game content.
        gameSprite.onload = () => {
            isGameLoading = false;
            gameLoader.style.display = 'none';
            gameContent.style.display = 'block';
        };
        gameSprite.onerror = () => {
            showAlert("Failed to load the Pokémon sprite for the game. Please try again.");
            document.getElementById('back-to-pokedex-from-game').click(); // Go back to safety
        };
        
        gameSprite.src = getBestSpriteUrl(correctPokemon); gameSprite.classList.remove('revealed');
        const options = pokemonDataArray.map(p => p.name).sort(() => Math.random() - 0.5);
        optionsContainer.innerHTML = ''; options.forEach(name => { const button = document.createElement('button'); button.className = 'game-option-btn'; button.textContent = name; button.onclick = (e) => handleGuess(e.target); optionsContainer.appendChild(button); });
    } catch (error) {
        showAlert('Could not load data for the next round. Please check your connection.');
        document.getElementById('back-to-pokedex-from-game').click();
    }
}

function handleGuess(button) { if (isRoundOver) return; isRoundOver = true; const allButtons = document.querySelectorAll('.game-option-btn'); allButtons.forEach(btn => btn.disabled = true); document.getElementById('use-hint-btn').disabled = true; document.getElementById('game-pokemon-sprite').classList.add('revealed'); const guessedName = button.textContent; const resultMsg = document.getElementById('game-result-message'); if (guessedName === correctPokemonName) { correctAnswerAudio.currentTime = 0; correctAnswerAudio.volume = 0.5; correctAnswerAudio.play(); currentStreak++; resultMsg.textContent = 'Correct!'; resultMsg.style.color = 'var(--color-grass)'; button.classList.add('correct'); addExp(15 + (currentStreak * 5)); if (currentStreak > highScore) { highScore = currentStreak; } } else { currentStreak = 0; resultMsg.textContent = `Nope! It's ${correctPokemonName}.`; resultMsg.style.color = 'var(--color-fire)'; button.classList.add('incorrect'); allButtons.forEach(btn => { if (btn.textContent === correctPokemonName) btn.classList.add('correct'); }); } savePlayerData(); updatePlayerStatsUI(); document.getElementById('next-round-btn').style.display = 'inline-block'; }
function useHint() { if (availableHints <= 0 || isRoundOver) return; availableHints--; savePlayerData(); updatePlayerStatsUI(); const hintBtn = document.getElementById('use-hint-btn'); hintBtn.disabled = true; const incorrectButtons = Array.from(document.querySelectorAll('.game-option-btn')).filter(b => b.textContent !== correctPokemonName); incorrectButtons.sort(() => Math.random() - 0.5); incorrectButtons[0].disabled = true; incorrectButtons[1].disabled = true; }

// Initial Setup Listeners
startGameBtn.addEventListener('click', () => { playClickSound(); displayGameView(); });
loaderOverlay.addEventListener('click', () => {
    loadPlayerData();
    updateBGM(true);
    populateTopNav();
    populateNumberList();
    fetchPokemonData(currentPokemonId);
}, { once: true });