// =========================
// PetNourish – script.js
// =========================

// --------------- DOM REFS ---------------

// Onboarding / account
const onboardingOverlay = document.getElementById('onboarding-overlay');
const onboardingForm = document.getElementById('onboarding-form');
const userNameInput = document.getElementById('userName');
const userRoleSelect = document.getElementById('userRole');
const userGreetingEl = document.getElementById('user-greeting');
const accountBtn = document.getElementById('account-btn');
const accountMenu = document.getElementById('account-menu');
const accountNameEl = document.getElementById('account-name');
const accountMenuNameEl = document.getElementById('account-menu-name');
const switchUserBtn = document.getElementById('switch-user-btn');

// Theme
const themeToggle = document.getElementById('theme-toggle');

// Pet form
const petForm = document.getElementById('pet-form');
const petNameInput = document.getElementById('petName');
const speciesSelect = document.getElementById('species');
const ageCategorySelect = document.getElementById('ageCategory');
const weightInput = document.getElementById('weight');
const activitySelect = document.getElementById('activity');
const healthSelect = document.getElementById('health');
const budgetSelect = document.getElementById('budget');
const weightError = document.getElementById('weight-error');
const submitBtn = document.getElementById('submit-btn');

// Saved pets
const savedPetsContainer = document.getElementById('saved-pets');
const savedPetsListEl = document.getElementById('saved-pets-list');

// Recommendations
const resultsSubtitleEl = document.getElementById('results-subtitle');
const petSummaryPill = document.getElementById('pet-summary-pill');
const petSummaryText = document.getElementById('pet-summary-text');
const recommendationsListEl = document.getElementById('recommendations-list');
const sortBySelect = document.getElementById('sortBy');
const comparePanel = document.getElementById('compare-panel');
const compareGrid = document.getElementById('compare-grid');
const clearCompareBtn = document.getElementById('clear-compare');

// Details
const detailsCard = document.getElementById('details-card');
const detailsPlaceholder = document.getElementById('details-placeholder');
const detailsContent = document.getElementById('details-content');
const detailNameEl = document.getElementById('detail-name');
const detailBrandEl = document.getElementById('detail-brand');
const detailScoreBadge = document.getElementById('detail-score-badge');
const detailScoreText = document.getElementById('detail-score-text');
const detailTagsRow = document.getElementById('detail-tags');
const detailHighlightsEl = document.getElementById('detail-highlights');
const detailIngredientsEl = document.getElementById('detail-ingredients');
const insightsListEl = document.getElementById('insights-list');
const feedWeightInput = document.getElementById('feed-weight');
const feedActivitySelect = document.getElementById('feed-activity');
const calculateBtn = document.getElementById('calculate-btn');
const feedingOutputEl = document.getElementById('feeding-output');

// Reminders
const mealsPerDaySelect = document.getElementById('meals-per-day');
const buildScheduleBtn = document.getElementById('build-schedule');
const reminderOutputList = document.getElementById('reminder-output');
const healthNotesTextarea = document.getElementById('health-notes');
const saveHealthNotesBtn = document.getElementById('save-health-notes');
const healthNotesDisplay = document.getElementById('health-notes-display');

// Sitters
const sittersTypeSelect = document.getElementById('sitters-type');
const sittersLocationInput = document.getElementById('sitters-location');
const sittersSearchBtn = document.getElementById('sitters-search-btn');
const sittersListEl = document.getElementById('sitters-list');

// Shops / favourites / map
const favoritesListEl = document.getElementById('favorites-list');
const destinationInput = document.getElementById('destination-input');
const routeSearchBtn = document.getElementById('route-search-btn');
const shopsMapEl = document.getElementById('shops-map');
const shopsListEl = document.getElementById('shops-list');

// Toast
const toastEl = document.getElementById('toast');

// --------------- STATE ---------------

let currentUser = null; // { name, role }
let currentPetProfile = null; // from form
let currentFood = null; // currently selected food in details panel

let savedPets = [];          // [{id, name, species,...}]
let favoriteFoodIds = new Set(); // from localStorage

let compareSelectedIds = new Set();

// Map / OSM state
let osmMap = null;
let userMarker = null;
let destMarker = null;
let blueRouteLayer = null;
let redRouteLayer = null;
let poiLayer = null;
let userCoords = null;       // [lat, lng]
let destCoords = null;       // [lat, lng]
let currentPetPlaces = [];   // POIs from Overpass

// --------------- SAMPLE DATA ---------------

// A small, fake "database" of foods for MVP
const FOODS = [
  {
    id: 'f1',
    name: 'Gentle Digest Chicken',
    brand: 'CalmPaws',
    species: 'dog',
    age: 'adult',
    score: 92,
    priceTier: 'mid',
    protein: 26,
    tags: ['Sensitive stomach', 'Grain-free', 'High digestibility'],
    highlights: 'Gentle chicken-based formula for dogs with sensitive digestion.',
    ingredients: 'Chicken, rice, oats, beet pulp, salmon oil, prebiotic fibre.',
    bestFor: {
      activity: ['low', 'normal'],
      health: ['sensitive', 'none'],
      weightFocus: false
    }
  },
  {
    id: 'f2',
    name: 'Lean Life Weight Control',
    brand: 'TrimTail',
    species: 'dog',
    age: 'adult',
    score: 88,
    priceTier: 'mid',
    protein: 24,
    tags: ['Weight control', 'Low fat', 'High fibre'],
    highlights: 'Helps manage weight while keeping your dog full and satisfied.',
    ingredients: 'Turkey, barley, peas, beet pulp, flaxseed, L-carnitine.',
    bestFor: {
      activity: ['low'],
      health: ['weight'],
      weightFocus: true
    }
  },
  {
    id: 'f3',
    name: 'Shiny Coat Salmon',
    brand: 'GlowFur',
    species: 'cat',
    age: 'adult',
    score: 94,
    priceTier: 'premium',
    protein: 34,
    tags: ['Skin & coat', 'Omega-rich', 'Indoor cats'],
    highlights: 'High salmon content with omegas to support skin and coat health.',
    ingredients: 'Salmon, herring meal, brown rice, potato, fish oil.',
    bestFor: {
      activity: ['low', 'normal'],
      health: ['sensitive', 'none'],
      weightFocus: false
    }
  },
  {
    id: 'f4',
    name: 'Kitten Start Formula',
    brand: 'LittleSteps',
    species: 'cat',
    age: 'puppy',
    score: 90,
    priceTier: 'mid',
    protein: 32,
    tags: ['Growth', 'DHA', 'Small kibble'],
    highlights: 'Developed for kittens with high energy and growth needs.',
    ingredients: 'Chicken, rice, corn, fish oil, egg product.',
    bestFor: {
      activity: ['high', 'normal'],
      health: ['none'],
      weightFocus: false
    }
  },
  {
    id: 'f5',
    name: 'Senior Comfort Turkey',
    brand: 'GoldenYears',
    species: 'dog',
    age: 'senior',
    score: 86,
    priceTier: 'value',
    protein: 22,
    tags: ['Senior', 'Joint support', 'Easily chewable'],
    highlights: 'Gentle formula with glucosamine to support aging joints.',
    ingredients: 'Turkey, rice, oats, glucosamine, chondroitin.',
    bestFor: {
      activity: ['low'],
      health: ['none', 'weight'],
      weightFocus: false
    }
  }
];

// Fictional sitter profiles
const SITTERS = [
  {
    id: 's1',
    name: 'Linh',
    emoji: '😺',
    services: ['boarding', 'home-visit'],
    areas: ['District 1', 'District 3'],
    speciesFocus: ['cat'],
    seniorFriendly: true,
    note: 'Quiet apartment, lots of cat shelves and hiding spots.',
    rating: 4.9
  },
  {
    id: 's2',
    name: 'Huy',
    emoji: '🐕',
    services: ['home-visit'],
    areas: ['Binh Thanh', 'Phu Nhuan'],
    speciesFocus: ['dog'],
    seniorFriendly: false,
    note: 'Enjoys long walks and outdoor play.',
    rating: 4.7
  },
  {
    id: 's3',
    name: 'Mai',
    emoji: '🐾',
    services: ['boarding'],
    areas: ['District 7'],
    speciesFocus: ['dog', 'cat'],
    seniorFriendly: true,
    note: 'Has experience with medication for older pets.',
    rating: 4.8
  }
];

// --------------- UTILITIES ---------------

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('show');
  setTimeout(() => {
    toastEl.classList.remove('show');
  }, 2600);
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('LocalStorage error:', e);
  }
}

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

// --------------- THEME ---------------

function applyStoredThemePreference() {
  const stored = loadFromStorage('petn_theme', 'light');
  if (stored === 'dark') {
    document.body.classList.add('theme-dark');
  }
  updateThemeToggleUI();
}

function updateThemeToggleUI() {
  if (!themeToggle) return;
  const iconSpan = themeToggle.querySelector('.theme-toggle__icon');
  const labelSpan = themeToggle.querySelector('.theme-toggle__label');
  const isDark = document.body.classList.contains('theme-dark');

  if (isDark) {
    if (iconSpan) iconSpan.textContent = '☀️';
    if (labelSpan) labelSpan.textContent = 'Light';
  } else {
    if (iconSpan) iconSpan.textContent = '🌙';
    if (labelSpan) labelSpan.textContent = 'Dark';
  }
}

// --------------- ONBOARDING / ACCOUNT ---------------

function initUserContext() {
  currentUser = loadFromStorage('petn_user', null);

  if (currentUser) {
    // Hide overlay
    if (onboardingOverlay) onboardingOverlay.style.display = 'none';
    updateUserUI();
  } else {
    if (onboardingOverlay) onboardingOverlay.style.display = 'flex';
  }
}

function updateUserUI() {
  if (!currentUser) return;

  const { name, role } = currentUser;
  const labelMap = {
    'my-pet': 'your own pet',
    'family-pet': 'a family pet',
    'client-pet': 'a client’s pet',
    'shelter-pet': 'a shelter/foster pet',
    'other': 'this pet'
  };
  const roleText = labelMap[role] || 'this pet';

  if (userGreetingEl) {
    userGreetingEl.hidden = false;
    userGreetingEl.textContent = `Hi ${name}, you’re managing ${roleText} today.`;
  }

  if (accountNameEl) accountNameEl.textContent = name || 'Guest';
  if (accountMenuNameEl) accountMenuNameEl.textContent = name || 'Guest';
}

if (onboardingForm) {
  onboardingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = (userNameInput.value || '').trim() || 'Guest';
    const role = userRoleSelect.value || 'my-pet';

    currentUser = { name, role };
    saveToStorage('petn_user', currentUser);
    updateUserUI();

    if (onboardingOverlay) onboardingOverlay.style.display = 'none';
    showToast(`Welcome, ${name}!`);
  });
}

if (accountBtn && accountMenu) {
  accountBtn.addEventListener('click', () => {
    accountMenu.classList.toggle('show');
  });

  document.addEventListener('click', (e) => {
    if (!accountBtn.contains(e.target) && !accountMenu.contains(e.target)) {
      accountMenu.classList.remove('show');
    }
  });
}

if (switchUserBtn) {
  switchUserBtn.addEventListener('click', () => {
    // Clear stored user
    localStorage.removeItem('petn_user');
    currentUser = null;
    if (onboardingOverlay) onboardingOverlay.style.display = 'flex';
    accountMenu.classList.remove('show');
  });
}

// --------------- THEME TOGGLE ---------------

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('theme-dark');
    const isDark = document.body.classList.contains('theme-dark');
    saveToStorage('petn_theme', isDark ? 'dark' : 'light');
    updateThemeToggleUI();
  });
}

// --------------- PET PROFILE & VALIDATION ---------------

function buildPetProfileFromForm() {
  const name = (petNameInput.value || '').trim();
  const species = speciesSelect.value;
  const age = ageCategorySelect.value;
  const activity = activitySelect.value;
  const health = healthSelect.value;
  const budget = budgetSelect.value;
  const weightVal = parseFloat(weightInput.value);

  let weight = isNaN(weightVal) ? null : weightVal;
  let hasError = false;

  if (!weight || weight <= 0) {
    hasError = true;
    weightInput.classList.add('has-error');
    if (weightError) weightError.hidden = false;
  } else {
    weightInput.classList.remove('has-error');
    if (weightError) weightError.hidden = true;
  }

  if (hasError) return null;

  return {
    name: name || 'Your pet',
    species,
    age,
    activity,
    health,
    budget,
    weight
  };
}

function updatePetSummaryPill(profile) {
  if (!petSummaryPill || !petSummaryText) return;

  if (!profile) {
    petSummaryPill.hidden = true;
    return;
  }
  const speciesLabel = profile.species === 'dog' ? 'dog' : 'cat';
  const ageLabel = profile.age === 'puppy'
    ? (profile.species === 'dog' ? 'puppy' : 'kitten')
    : profile.age === 'senior'
      ? 'senior'
      : 'adult';

  petSummaryText.textContent =
    `${profile.name} • ${ageLabel} ${speciesLabel} • ${profile.weight} kg • ${profile.activity} activity`;
  petSummaryPill.hidden = false;
}

// --------------- FOOD MATCHING & RECOMMENDATIONS ---------------

function getMatchScoreForFood(pet, food) {
  let score = food.score || 80;

  // Species
  if (food.species === pet.species) {
    score += 5;
  } else {
    score -= 10;
  }

  // Age
  if (food.age === pet.age) {
    score += 4;
  } else if (pet.age === 'senior' && food.age === 'adult') {
    score += 1;
  }

  // Activity & health
  if (food.bestFor) {
    if (food.bestFor.activity && food.bestFor.activity.includes(pet.activity)) {
      score += 3;
    }
    if (food.bestFor.health && food.bestFor.health.includes(pet.health)) {
      score += 4;
    }
    if (pet.health === 'weight' && food.bestFor.weightFocus) {
      score += 4;
    }
  }

  // Budget – simple weighting
  if (pet.budget === 'value' && food.priceTier === 'premium') {
    score -= 4;
  } else if (pet.budget === 'premium' && food.priceTier === 'value') {
    score -= 2;
  }

  return Math.max(0, Math.min(100, score));
}

function getFoodsForPet(pet) {
  const filtered = FOODS.map(food => {
    const matchScore = getMatchScoreForFood(pet, food);
    return { ...food, matchScore };
  });

  return filtered;
}

function sortFoods(foods, sortBy) {
  const sorted = [...foods];
  if (sortBy === 'price') {
    const priceWeight = { value: 1, mid: 2, premium: 3 };
    sorted.sort((a, b) => (priceWeight[a.priceTier] || 2) - (priceWeight[b.priceTier] || 2));
  } else if (sortBy === 'protein') {
    sorted.sort((a, b) => (b.protein || 0) - (a.protein || 0));
  } else {
    // match
    sorted.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
  }
  return sorted;
}

function renderSkeletonRecommendations() {
  if (!recommendationsListEl) return;
  recommendationsListEl.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const skeleton = document.createElement('div');
    skeleton.className = 'skeleton-card';
    skeleton.innerHTML = `
      <div class="skeleton-avatar"></div>
      <div class="skeleton-content">
        <div class="skeleton-line long"></div>
        <div class="skeleton-line medium"></div>
        <div class="skeleton-line short"></div>
      </div>
    `;
    recommendationsListEl.appendChild(skeleton);
  }
}

function renderRecommendations(foods, pet) {
  if (!recommendationsListEl) return;
  recommendationsListEl.innerHTML = '';

  if (!foods.length) {
    recommendationsListEl.innerHTML = `
      <p style="font-size:13px; color: var(--text-muted); margin:0;">
        No matches yet – try adjusting the pet details or budget.
      </p>
    `;
    return;
  }

  foods.forEach(food => {
    const card = document.createElement('article');
    card.className = 'rec-card';
    card.dataset.id = food.id;

    const isFav = favoriteFoodIds.has(food.id);
    const favClass = isFav ? 'favorite-toggle favorite-toggle--active' : 'favorite-toggle';

    card.innerHTML = `
      <div class="rec-avatar">
        ${food.species === 'dog' ? '🐶' : '🐱'}
      </div>
      <div class="rec-content">
        <h3 class="rec-title">${food.name}</h3>
        <div class="rec-brand-line">
          <span class="rec-brand">${food.brand} • ${food.priceTier} • ${food.protein}% protein</span>
          <span class="score-bubble">${food.matchScore}% match</span>
        </div>
        <div class="chip-row">
          ${food.tags.map(t => `<span class="chip chip-green">${t}</span>`).join('')}
        </div>
        <div class="match-meter">
          <div class="match-meter-fill" style="width:${food.matchScore}%;"></div>
        </div>
      </div>
      <div class="rec-actions">
        <button type="button" class="${favClass}" data-id="${food.id}" aria-label="Favorite food">
          ${isFav ? '❤️' : '🤍'}
        </button>
        <div class="compare-control">
          <input type="checkbox" class="compare-checkbox" data-id="${food.id}" ${compareSelectedIds.has(food.id) ? 'checked' : ''}/>
          <span>Compare</span>
        </div>
      </div>
    `;

    // Clicking the card (but not the heart / checkbox) shows details
    card.addEventListener('click', (e) => {
      const isHeart = e.target.closest('.favorite-toggle');
      const isCompare = e.target.classList.contains('compare-checkbox');
      if (isHeart || isCompare) return;
      setActiveRecCard(card);
      showFoodDetails(food, pet);
    });

    // Favorite toggle
    const favBtn = card.querySelector('.favorite-toggle');
    if (favBtn) {
      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavoriteFood(food.id, favBtn);
      });
    }

    // Compare checkbox
    const compareCheckbox = card.querySelector('.compare-checkbox');
    if (compareCheckbox) {
      compareCheckbox.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = compareCheckbox.dataset.id;
        if (compareCheckbox.checked) {
          compareSelectedIds.add(id);
        } else {
          compareSelectedIds.delete(id);
        }
        renderComparePanel();
      });
    }

    recommendationsListEl.appendChild(card);
  });

  // Auto-open first
  const first = foods[0];
  const firstCard = recommendationsListEl.querySelector('.rec-card');
  if (first && firstCard) {
    setActiveRecCard(firstCard);
    showFoodDetails(first, pet);
  }
}

function setActiveRecCard(card) {
  const cards = recommendationsListEl.querySelectorAll('.rec-card');
  cards.forEach(c => c.classList.remove('rec-card--active'));
  card.classList.add('rec-card--active');
}

// --------------- FAVORITES ---------------

function loadFavorites() {
  const ids = loadFromStorage('petn_favorites', []);
  favoriteFoodIds = new Set(ids);
}

function saveFavorites() {
  saveToStorage('petn_favorites', Array.from(favoriteFoodIds));
  renderFavoritesStrip();
}

function toggleFavoriteFood(id, btnEl) {
  if (favoriteFoodIds.has(id)) {
    favoriteFoodIds.delete(id);
    showToast('Removed from favourites.');
  } else {
    favoriteFoodIds.add(id);
    showToast('Added to favourites.');
  }
  // Update UI
  if (btnEl) {
    const isFav = favoriteFoodIds.has(id);
    btnEl.classList.toggle('favorite-toggle--active', isFav);
    btnEl.textContent = isFav ? '❤️' : '🤍';
  }
  saveFavorites();
}

function renderFavoritesStrip() {
  if (!favoritesListEl) return;
  favoritesListEl.innerHTML = '';

  if (!favoriteFoodIds.size) {
    favoritesListEl.innerHTML = `
      <span style="font-size:12px; color:var(--text-muted);">
        Tap ❤️ on a food to pin it here.
      </span>
    `;
    return;
  }

  FOODS.forEach(food => {
    if (!favoriteFoodIds.has(food.id)) return;
    const chip = document.createElement('div');
    chip.className = 'favorite-food-chip';
    chip.innerHTML = `
      <span>${food.species === 'dog' ? '🐶' : '🐱'} ${food.name}</span>
      <span class="favorite-food-chip__score">${food.score}% base score</span>
    `;
    favoritesListEl.appendChild(chip);
  });
}

// --------------- FOOD DETAILS & FEEDING CALC ---------------

function showFoodDetails(food, pet) {
  currentFood = food;
  currentPetProfile = pet;

  if (!detailsContent || !detailsPlaceholder) return;

  detailsPlaceholder.style.display = 'none';
  detailsContent.hidden = false;
  detailsContent.classList.add('details-animate');
  setTimeout(() => detailsContent.classList.remove('details-animate'), 280);

  detailNameEl.textContent = food.name;
  detailBrandEl.textContent = `${food.brand} • ${food.priceTier} • ${food.protein}% protein`;
  detailScoreText.textContent = `${food.score}% quality base`;

  // Tags
  detailTagsRow.innerHTML = '';
  food.tags.forEach(tag => {
    const span = document.createElement('span');
    span.className = 'chip chip-green';
    span.textContent = tag;
    detailTagsRow.appendChild(span);
  });

  detailHighlightsEl.textContent = food.highlights;
  detailIngredientsEl.textContent = food.ingredients;

  // Insights
  insightsListEl.innerHTML = '';
  if (pet) {
    const speciesLabel = pet.species === 'dog' ? 'dog' : 'cat';
    const ageLabel =
      pet.age === 'puppy'
        ? (pet.species === 'dog' ? 'puppy' : 'kitten')
        : pet.age === 'senior'
        ? 'senior'
        : 'adult';

    const li1 = document.createElement('li');
    li1.textContent = `Balanced for an ${ageLabel} ${speciesLabel} (${pet.activity} activity).`;
    insightsListEl.appendChild(li1);

    if (pet.health === 'sensitive') {
      const li = document.createElement('li');
      li.textContent = 'Focuses on gentle digestion and low-irritant ingredients.';
      insightsListEl.appendChild(li);
    } else if (pet.health === 'weight') {
      const li = document.createElement('li');
      li.textContent = 'Supports weight management with controlled calories.';
      insightsListEl.appendChild(li);
    } else if (pet.health === 'allergy') {
      const li = document.createElement('li');
      li.textContent = 'Check the ingredient list carefully for trigger items.';
      insightsListEl.appendChild(li);
    }

    const li3 = document.createElement('li');
    li3.textContent = 'Always transition gradually over 7–10 days to avoid stomach upsets (concept tip).';
    insightsListEl.appendChild(li3);
  }

  // Feeding calculator defaults
  if (pet) {
    feedWeightInput.value = pet.weight;
    feedActivitySelect.value = pet.activity;
    updateFeedingOutput();
  } else {
    feedWeightInput.value = '';
    feedActivitySelect.value = 'normal';
    feedingOutputEl.textContent = 'Daily amount: – g (estimate)';
  }
}

function estimateDailyGrams(weightKg, activity, food) {
  // Tiny fake formula for demo:
  // base = 30 * weight + 70 (kcal); convert to grams with ~3.8kcal/g
  const baseKcal = 30 * weightKg + 70;
  let factor = 1;
  if (activity === 'low') factor = 0.9;
  if (activity === 'high') factor = 1.1;

  const kcal = baseKcal * factor;
  const grams = kcal / 3.8;
  // Slight adjust by protein
  const adjustment = (food.protein || 26) / 26;
  return Math.round(grams * adjustment);
}

function updateFeedingOutput() {
  if (!currentFood) return;
  const weightVal = parseFloat(feedWeightInput.value);
  if (!weightVal || weightVal <= 0) {
    feedingOutputEl.textContent = 'Daily amount: – g (estimate)';
    return;
  }
  const activity = feedActivitySelect.value || 'normal';
  const grams = estimateDailyGrams(weightVal, activity, currentFood);
  feedingOutputEl.textContent = `Daily amount: ~${grams} g (concept estimate)`;
}

if (calculateBtn) {
  calculateBtn.addEventListener('click', () => {
    updateFeedingOutput();
  });
}

// --------------- SAVED PETS ---------------

function loadSavedPets() {
  savedPets = loadFromStorage('petn_saved_pets', []);
}

function saveSavedPets() {
  saveToStorage('petn_saved_pets', savedPets);
}

function renderSavedPets() {
  if (!savedPetsListEl) return;
  savedPetsListEl.innerHTML = '';

  if (!savedPets.length) {
    savedPetsContainer.style.display = 'none';
    return;
  }

  savedPetsContainer.style.display = 'block';

  savedPets.forEach(p => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'saved-pet-chip';
    chip.dataset.id = p.id;

    chip.innerHTML = `
      <span class="saved-pet-main">${p.name}</span>
      <span style="font-size:11px; color:var(--text-muted);">
        ${p.species === 'dog' ? '🐶' : '🐱'} • ${p.age} • ${p.weight} kg
      </span>
      <button type="button" class="saved-pet-delete" aria-label="Delete saved pet">&times;</button>
    `;

    const deleteBtn = chip.querySelector('.saved-pet-delete');

    // Load profile on chip click (not delete)
    chip.addEventListener('click', (e) => {
      if (e.target === deleteBtn) return; // handled separately
      loadPetIntoForm(p.id);
    });

    // Delete
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      savedPets = savedPets.filter(sp => sp.id !== p.id);
      saveSavedPets();
      renderSavedPets();
      showToast(`Deleted saved pet: ${p.name}`);
    });

    savedPetsListEl.appendChild(chip);
  });
}

function upsertSavedPet(profile) {
  if (!profile || !profile.name) return;

  const existing = savedPets.find(p => p.name.toLowerCase() === profile.name.toLowerCase());
  if (existing) {
    Object.assign(existing, profile);
  } else {
    const id = `pet_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    savedPets.push({ id, ...profile });
  }
  saveSavedPets();
  renderSavedPets();
}

function loadPetIntoForm(id) {
  const pet = savedPets.find(p => p.id === id);
  if (!pet) return;

  petNameInput.value = pet.name;
  speciesSelect.value = pet.species;
  ageCategorySelect.value = pet.age;
  weightInput.value = pet.weight;
  activitySelect.value = pet.activity;
  healthSelect.value = pet.health;
  budgetSelect.value = pet.budget;

  showToast(`Loaded pet profile for ${pet.name}`);
  // Re-run recommendations
  const profile = buildPetProfileFromForm();
  if (profile) {
    runRecommendationsFlow(profile);
  }
}

// --------------- COMPARE PANEL ---------------

function renderComparePanel() {
  if (!comparePanel || !compareGrid) return;

  if (!compareSelectedIds.size) {
    comparePanel.hidden = true;
    compareGrid.innerHTML = '';
    return;
  }

  comparePanel.hidden = false;
  compareGrid.innerHTML = '';

  const selectedFoods = FOODS.filter(f => compareSelectedIds.has(f.id));
  if (selectedFoods.length < 1) {
    comparePanel.hidden = true;
    return;
  }

  // Header row
  const labelCol = document.createElement('div');
  labelCol.className = 'compare-label';
  labelCol.textContent = 'Feature';
  compareGrid.appendChild(labelCol);

  selectedFoods.forEach(food => {
    const header = document.createElement('div');
    header.className = 'compare-cell-title';
    header.textContent = food.name;
    compareGrid.appendChild(header);
  });

  // Protein
  const proteinLabel = document.createElement('div');
  proteinLabel.className = 'compare-label';
  proteinLabel.textContent = 'Protein';
  compareGrid.appendChild(proteinLabel);

  selectedFoods.forEach(food => {
    const cell = document.createElement('div');
    cell.textContent = `${food.protein}%`;
    compareGrid.appendChild(cell);
  });

  // Price tier
  const priceLabel = document.createElement('div');
  priceLabel.className = 'compare-label';
  priceLabel.textContent = 'Price tier';
  compareGrid.appendChild(priceLabel);

  selectedFoods.forEach(food => {
    const cell = document.createElement('div');
    cell.innerHTML = `<span class="compare-pill">${food.priceTier}</span>`;
    compareGrid.appendChild(cell);
  });

  // Base score
  const scoreLabel = document.createElement('div');
  scoreLabel.className = 'compare-label';
  scoreLabel.textContent = 'Base score';
  compareGrid.appendChild(scoreLabel);

  selectedFoods.forEach(food => {
    const cell = document.createElement('div');
    cell.textContent = `${food.score}`;
    compareGrid.appendChild(cell);
  });
}

if (clearCompareBtn) {
  clearCompareBtn.addEventListener('click', () => {
    compareSelectedIds.clear();
    renderComparePanel();
    // Uncheck checkboxes in rec list
    const checkboxes = document.querySelectorAll('.compare-checkbox');
    checkboxes.forEach(cb => { cb.checked = false; });
  });
}

// --------------- REMINDERS & HEALTH NOTES ---------------

function buildScheduleSuggestion(meals) {
  const baseTimes = {
    2: ['8:00 AM', '6:00 PM'],
    3: ['7:30 AM', '1:00 PM', '7:30 PM'],
    4: ['7:00 AM', '12:00 PM', '5:00 PM', '9:30 PM']
  };
  return baseTimes[meals] || baseTimes[3];
}

if (buildScheduleBtn) {
  buildScheduleBtn.addEventListener('click', () => {
    const meals = parseInt(mealsPerDaySelect.value, 10) || 3;
    const times = buildScheduleSuggestion(meals);
    reminderOutputList.innerHTML = '';
    times.forEach((t, index) => {
      const li = document.createElement('li');
      li.textContent = `Meal ${index + 1}: ${t}`;
      reminderOutputList.appendChild(li);
    });
  });
}

function loadHealthNotes() {
  const note = loadFromStorage('petn_health_note', '');
  if (note && healthNotesDisplay) {
    healthNotesDisplay.textContent = note;
  }
}

if (saveHealthNotesBtn) {
  saveHealthNotesBtn.addEventListener('click', () => {
    const note = (healthNotesTextarea.value || '').trim();
    if (!note) {
      showToast('Write something about your concern first.');
      return;
    }
    saveToStorage('petn_health_note', note);
    if (healthNotesDisplay) {
      healthNotesDisplay.textContent = note;
    }
    showToast('Health note stored (concept only).');
  });
}

// --------------- PET SITTERS ---------------

function getPetBasedBadgesForSitter(pet, sitter) {
  const badges = [];

  if (!pet) return badges;

  if (pet.species === 'cat' && sitter.speciesFocus.includes('cat')) {
    badges.push('Best for cats');
  }

  if (pet.species === 'dog' && sitter.speciesFocus.includes('dog')) {
    badges.push('Great with dogs');
  }

  if (pet.age === 'senior' && sitter.seniorFriendly) {
    badges.push('Great with seniors');
  }

  if (pet.health === 'sensitive') {
    badges.push('Gentle care');
  }

  return badges;
}

function renderSittersList(pet, filterType, locationText) {
  sittersListEl.innerHTML = '';

  const list = SITTERS.filter(s => {
    if (filterType && filterType !== 'any' && !s.services.includes(filterType)) {
      return false;
    }
    if (locationText) {
      const matchArea = s.areas.some(a =>
        a.toLowerCase().includes(locationText.toLowerCase())
      );
      if (!matchArea) return false;
    }
    return true;
  });

  if (!list.length) {
    sittersListEl.innerHTML = `
      <p style="font-size:13px; color:var(--text-muted); margin:0;">
        No sitter profiles match this combination yet. Try changing the service type or area.
      </p>
    `;
    return;
  }

  list.forEach(s => {
    const badges = getPetBasedBadgesForSitter(pet, s);

    const card = document.createElement('div');
    card.className = 'sitter-card';
    card.innerHTML = `
      <div class="sitter-avatar">${s.emoji}</div>
      <div class="sitter-main">
        <div class="sitter-header-row">
          <p class="sitter-name">${s.name}</p>
          <span class="sitter-rating">⭐ ${s.rating.toFixed(1)}</span>
        </div>
        <p class="sitter-meta">
          Services: ${s.services.join(', ')} • Areas: ${s.areas.join(', ')}
        </p>
        <div class="sitter-tags">
          <span class="sitter-tag">
            Focus: ${s.speciesFocus.join(' & ')}
          </span>
          ${
            s.seniorFriendly
              ? '<span class="sitter-tag sitter-tag--match">Great with seniors</span>'
              : ''
          }
          ${
            badges
              .map(b => `<span class="sitter-tag sitter-tag--match">${b}</span>`)
              .join('')
          }
        </div>
        <p class="sitter-note">${s.note}</p>
      </div>
    `;

    sittersListEl.appendChild(card);
  });
}

if (sittersSearchBtn) {
  sittersSearchBtn.addEventListener('click', () => {
    const filterType = sittersTypeSelect.value;
    const loc = (sittersLocationInput.value || '').trim();

    if (!currentPetProfile) {
      showToast('Fill in the pet profile first so we can suggest better matches.');
    }

    renderSittersList(currentPetProfile, filterType, loc);
  });
}

// --------------- MAP / OSM / ROUTES ---------------

// Initialize Leaflet map & try to get GPS
function initRouteMap() {
  if (!shopsMapEl) return;
  if (osmMap) return; // already created

  osmMap = L.map(shopsMapEl).setView([10.78, 106.70], 12);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(osmMap);

  blueRouteLayer = L.layerGroup().addTo(osmMap);
  redRouteLayer = L.layerGroup().addTo(osmMap);
  poiLayer = L.layerGroup().addTo(osmMap);

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        userCoords = [pos.coords.latitude, pos.coords.longitude];

        if (userMarker) {
          osmMap.removeLayer(userMarker);
        }

        userMarker = L.marker(userCoords, {
          title: 'You are here'
        }).addTo(osmMap);

        userMarker.bindPopup('You are here').openPopup();
        osmMap.setView(userCoords, 15);
      },
      (err) => {
        console.warn('Geolocation error:', err);
        showToast('We could not access your GPS – map will use a default view.');
      },
      {
        enableHighAccuracy: true,
        timeout: 8000
      }
    );
  } else {
    showToast('Geolocation is not supported in this browser.');
  }
}

// Geocoding via Nominatim – limit to HCMC
async function geocodeDestination(query) {
  if (!query) return null;

  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.searchParams.set('q', query + ', Ho Chi Minh City, Vietnam');
  url.searchParams.set('format', 'json');
  url.searchParams.set('limit', '1');
  url.searchParams.set('addressdetails', '1');

  const res = await fetch(url.toString(), {
    headers: {
      'Accept-Language': 'en',
      'User-Agent': 'PetNourish-MVP/1.0 (student project)'
    }
  });

  const data = await res.json();
  if (!data || !data.length) return null;

  const best = data[0];
  return {
    lat: parseFloat(best.lat),
    lng: parseFloat(best.lon),
    displayName: best.display_name
  };
}

// Draw blue route from user → destination with OSRM
async function drawBlueRoute(startCoords, endCoords) {
  if (!blueRouteLayer || !osmMap) return;

  blueRouteLayer.clearLayers();

  const url = `https://router.project-osrm.org/route/v1/driving/${startCoords[1]},${startCoords[0]};${endCoords[1]},${endCoords[0]}?overview=full&geometries=geojson`;

  const res = await fetch(url);
  const data = await res.json();

  if (!data.routes || !data.routes.length) {
    showToast('Could not fetch route – try another destination.');
    return null;
  }

  const route = data.routes[0].geometry;
  const coords = route.coordinates.map(c => [c[1], c[0]]); // [lat, lng]

  const line = L.polyline(coords, {
    color: 'blue',
    weight: 4,
    opacity: 0.85
  }).addTo(blueRouteLayer);

  const group = L.featureGroup([line]);
  if (userMarker) group.addLayer(userMarker);
  if (destMarker) group.addLayer(destMarker);
  osmMap.fitBounds(group.getBounds().pad(0.2));

  return coords; // used for bounding box
}

function computeRouteBoundingBox(routeCoords, padding = 0.01) {
  if (!routeCoords || !routeCoords.length) return null;

  let minLat = routeCoords[0][0];
  let maxLat = routeCoords[0][0];
  let minLng = routeCoords[0][1];
  let maxLng = routeCoords[0][1];

  for (const [lat, lng] of routeCoords) {
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
  }

  return {
    south: minLat - padding,
    north: maxLat + padding,
    west: minLng - padding,
    east: maxLng + padding
  };
}

// Overpass: real pet shops & vet clinics around route
async function fetchPetPlacesAlongRoute(bbox) {
  const fallback = {
    south: 10.70,
    north: 10.90,
    west: 106.60,
    east: 106.80
  };
  const box = bbox || fallback;

  const query = `
    [out:json][timeout:25];
    (
      node["shop"="pet"](${box.south},${box.west},${box.north},${box.east});
      way["shop"="pet"](${box.south},${box.west},${box.north},${box.east});
      node["amenity"="veterinary"](${box.south},${box.west},${box.north},${box.east});
      way["amenity"="veterinary"](${box.south},${box.west},${box.north},${box.east});
    );
    out center;
  `;

  const url = 'https://overpass-api.de/api/interpreter';
  const res = await fetch(url, {
    method: 'POST',
    body: query,
    headers: {
      'Content-Type': 'text/plain;charset=UTF-8'
    }
  });

  const data = await res.json();
  if (!data.elements) return [];

  const places = [];

  for (const el of data.elements) {
    const tags = el.tags || {};
    const isPetShop = tags.shop === 'pet';
    const isVet = tags.amenity === 'veterinary';

    if (!isPetShop && !isVet) continue;

    let lat = el.lat;
    let lng = el.lon;
    if ((!lat || !lng) && el.center) {
      lat = el.center.lat;
      lng = el.center.lon;
    }
    if (!lat || !lng) continue;

    places.push({
      id: el.id,
      lat,
      lng,
      name: tags.name || (isVet ? 'Veterinary clinic' : 'Pet shop'),
      type: isVet ? 'vet' : 'shop',
      address: tags['addr:street'] || '',
      suburb: tags['addr:suburb'] || tags['addr:district'] || '',
      phone: tags.phone || tags['contact:phone'] || '',
      website: tags.website || tags['contact:website'] || ''
    });
  }

  return places;
}

// Red route from user → selected pet place
async function drawRedRouteToPlace(place) {
  if (!redRouteLayer || !osmMap) return;
  if (!userCoords) {
    showToast('We need your location to draw a route to this place.');
    return;
  }

  redRouteLayer.clearLayers();

  const start = userCoords;
  const end = [place.lat, place.lng];
  const url = `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`;

  const res = await fetch(url);
  const data = await res.json();

  if (!data.routes || !data.routes.length) {
    showToast('Could not draw route to this pet place right now.');
    return;
  }

  const route = data.routes[0].geometry;
  const coords = route.coordinates.map(c => [c[1], c[0]]);

  const line = L.polyline(coords, {
    color: 'red',
    weight: 4,
    opacity: 0.9
  }).addTo(redRouteLayer);

  const group = L.featureGroup([line]);
  if (userMarker) group.addLayer(userMarker);
  osmMap.fitBounds(group.getBounds().pad(0.2));

  showToast(`Showing route to ${place.name}`);
}

// Render map markers for pet places
function renderPetPlacesOnMap(places) {
  if (!poiLayer || !osmMap) return;
  poiLayer.clearLayers();

  const markers = [];

  places.forEach(place => {
    const emoji = place.type === 'vet' ? '🏥' : '🐾';

    const marker = L.marker([place.lat, place.lng], {
      title: place.name
    }).addTo(poiLayer);

    const popupHtml = `
      <strong>${emoji} ${place.name}</strong><br>
      ${place.type === 'vet' ? 'Veterinary clinic' : 'Pet shop'}<br>
      ${(place.address || place.suburb) ? `${place.address || ''} ${place.suburb || ''}` : ''}
    `;

    marker.bindPopup(popupHtml);

    marker.on('click', () => {
      drawRedRouteToPlace(place);
    });

    markers.push(marker);
  });

  if (markers.length) {
    const group = L.featureGroup(markers);
    if (userMarker) group.addLayer(userMarker);
    if (destMarker) group.addLayer(destMarker);
    osmMap.fitBounds(group.getBounds().pad(0.2));
  }
}

function renderPetPlacesList(places) {
  if (!shopsListEl) return;
  shopsListEl.innerHTML = '';

  if (!places.length) {
    shopsListEl.innerHTML = `
      <p style="font-size:13px; color: var(--text-muted); margin:0;">
        No pet shops or vet clinics found near this route right now. Try a different destination.
      </p>
    `;
    return;
  }

  places.forEach(place => {
    const card = document.createElement('div');
    card.className = 'shop-card';

    const emoji = place.type === 'vet' ? '🏥' : '🐾';
    const typeLabel = place.type === 'vet' ? 'Vet clinic' : 'Pet shop';

    card.innerHTML = `
      <div class="shop-emoji">${emoji}</div>
      <div class="shop-main">
        <div class="shop-header-row">
          <p class="shop-name">${place.name}</p>
        </div>
        <p class="shop-meta">
          ${typeLabel}
          ${place.suburb ? ` • ${place.suburb}` : ''}
        </p>
        <div class="shop-badges">
          <span class="shop-badge">OpenStreetMap data</span>
          ${
            place.type === 'vet'
              ? '<span class="shop-badge shop-badge--sale">Emergency-ready</span>'
              : ''
          }
        </div>
        ${place.website ? `<p class="sitter-note">Website: ${place.website}</p>` : ''}
        ${place.phone ? `<p class="sitter-note">Phone: ${place.phone}</p>` : ''}
      </div>
    `;

    card.addEventListener('click', () => {
      if (osmMap) {
        osmMap.setView([place.lat, place.lng], 16);
      }
      drawRedRouteToPlace(place);
    });

    shopsListEl.appendChild(card);
  });
}

// Route button click
if (routeSearchBtn) {
  if (!routeSearchBtn.dataset.originalText) {
    routeSearchBtn.dataset.originalText = routeSearchBtn.textContent;
  }

  routeSearchBtn.addEventListener('click', async () => {
    const destText = (destinationInput.value || '').trim();
    if (!destText) {
      showToast('Enter a destination in Ho Chi Minh City first.');
      return;
    }

    initRouteMap();

    routeSearchBtn.disabled = true;
    routeSearchBtn.classList.add('is-loading');
    routeSearchBtn.textContent = 'Finding route…';

    shopsListEl.innerHTML = '';
    if (poiLayer) poiLayer.clearLayers();
    if (redRouteLayer) redRouteLayer.clearLayers();
    if (blueRouteLayer) blueRouteLayer.clearLayers();

    try {
      const dest = await geocodeDestination(destText);
      if (!dest) {
        showToast('Could not find that place in Ho Chi Minh City.');
        return;
      }

      destCoords = [dest.lat, dest.lng];

      if (destMarker) {
        osmMap.removeLayer(destMarker);
      }
      destMarker = L.marker(destCoords, { title: dest.displayName })
        .addTo(osmMap)
        .bindPopup(`Destination: ${dest.displayName}`);

      if (!userCoords) {
        showToast('We could not access your GPS – route will start from the default map center.');
        osmMap.setView(destCoords, 14);
        return;
      }

      const routeCoords = await drawBlueRoute(userCoords, destCoords);
      if (!routeCoords) return;

      const bbox = computeRouteBoundingBox(routeCoords, 0.01);
      const places = await fetchPetPlacesAlongRoute(bbox);

      currentPetPlaces = places;
      renderPetPlacesOnMap(places);
      renderPetPlacesList(places);

      showToast(`Found ${places.length} pet shops / vet clinics near your route (concept).`);
    } catch (err) {
      console.error(err);
      showToast('Something went wrong with map services. Try again later.');
    } finally {
      routeSearchBtn.disabled = false;
      routeSearchBtn.classList.remove('is-loading');
      routeSearchBtn.textContent = routeSearchBtn.dataset.originalText || 'Route & find pet spots';
    }
  });
}

// --------------- FORM SUBMIT: MAIN FLOW ---------------

function runRecommendationsFlow(profile) {
  currentPetProfile = profile;
  updatePetSummaryPill(profile);

  // Save pet profile to saved list
  upsertSavedPet(profile);

  resultsSubtitleEl.textContent = 'Calculating best matches for your pet…';
  renderSkeletonRecommendations();

  setTimeout(() => {
    const foodsWithMatch = getFoodsForPet(profile);
    const sorted = sortFoods(foodsWithMatch, sortBySelect.value);

    resultsSubtitleEl.textContent =
      'Tap a card to see why it’s a good match. This is concept sample data only.';
    renderRecommendations(sorted, profile);
  }, 500);
}

if (petForm) {
  petForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const profile = buildPetProfileFromForm();
    if (!profile) return;
    runRecommendationsFlow(profile);
  });
}

if (sortBySelect) {
  sortBySelect.addEventListener('change', () => {
    if (!currentPetProfile) return;
    const foodsWithMatch = getFoodsForPet(currentPetProfile);
    const sorted = sortFoods(foodsWithMatch, sortBySelect.value);
    renderRecommendations(sorted, currentPetProfile);
  });
}

// --------------- INITIALISATION ---------------

applyStoredThemePreference();
initUserContext();
loadFavorites();
renderFavoritesStrip();
loadSavedPets();
renderSavedPets();
loadHealthNotes();
initRouteMap();