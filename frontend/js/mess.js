import { api, checkAuth } from './api.js';

// Verify session
const user = checkAuth();

let currentHall = '';
let currentMenus = [];

if (user) {
  // Populate user credentials
  document.getElementById('nav-username').textContent = user.name;
  document.getElementById('nav-role').textContent = user.role;

  // Bind logout button
  document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    api.auth.logout();
  });

  const selector = document.getElementById('hall-selector');
  currentHall = selector.value;

  // Select hall event listener
  selector.addEventListener('change', (e) => {
    currentHall = e.target.value;
    loadMessMenu();
  });

  // Modal control buttons
  document.getElementById('close-modal-btn').addEventListener('click', closeModal);
  document.getElementById('edit-menu-form').addEventListener('submit', handleUpdateMenu);

  // Initial fetch
  loadMessMenu();
}

// Alert helper
function showAlert(message, type = 'danger') {
  const container = document.getElementById('alert-container');
  container.innerHTML = `
    <div class="alert alert-${type}">
      <span>${message}</span>
    </div>
  `;
}

function clearAlerts() {
  document.getElementById('alert-container').innerHTML = '';
}

// Fetch mess menu from backend
async function loadMessMenu() {
  clearAlerts();
  try {
    currentMenus = await api.mess.get(currentHall);
    renderMessMenu();
  } catch (error) {
    showAlert('Could not load mess menu. Verify database server is active.');
  }
}

// Render cards
function renderMessMenu() {
  const display = document.getElementById('mess-menu-display');
  display.innerHTML = '';

  currentMenus.forEach(menu => {
    const card = document.createElement('div');
    card.className = 'menu-card';
    
    // Format timestamp
    const dateStr = new Date(menu.lastUpdated).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    card.innerHTML = `
      <div class="menu-day-title">
        <span>📅 ${menu.day}</span>
        <button class="edit-btn" data-day="${menu.day}">Edit</button>
      </div>
      <div class="meal-section">
        <div class="meal-name">🌅 Breakfast</div>
        <div class="meal-content">${menu.breakfast || 'Not updated'}</div>
      </div>
      <div class="meal-section">
        <div class="meal-name">☀️ Lunch</div>
        <div class="meal-content">${menu.lunch || 'Not updated'}</div>
      </div>
      <div class="meal-section">
        <div class="meal-name">🍵 Snacks (3:30 - 5:00)</div>
        <div class="meal-content">${menu.snacks || 'Not updated'}</div>
      </div>
      <div class="meal-section">
        <div class="meal-name">🌙 Dinner</div>
        <div class="meal-content">${menu.dinner || 'Not updated'}</div>
      </div>
      <div style="font-size: 0.75rem; color: var(--text-muted); border-top: 1px solid var(--border-glass); margin-top: 1rem; padding-top: 0.5rem; text-align: right;">
        Updated by <strong>${menu.updatedBy || 'System'}</strong> on ${dateStr}
      </div>
    `;

    // Hook edit button click
    card.querySelector('.edit-btn').addEventListener('click', () => {
      openModal(menu);
    });

    display.appendChild(card);
  });
}

// Modal actions
function openModal(menu) {
  const modal = document.getElementById('edit-modal');
  document.getElementById('modal-title').textContent = `Edit Menu - ${menu.day}`;
  document.getElementById('edit-day').value = menu.day;
  document.getElementById('edit-breakfast').value = menu.breakfast || '';
  document.getElementById('edit-lunch').value = menu.lunch || '';
  document.getElementById('edit-snacks').value = menu.snacks || '';
  document.getElementById('edit-dinner').value = menu.dinner || '';
  modal.style.display = 'flex';
}

function closeModal() {
  document.getElementById('edit-modal').style.display = 'none';
  document.getElementById('edit-menu-form').reset();
}

// Handle form update submission
async function handleUpdateMenu(e) {
  e.preventDefault();
  clearAlerts();

  const day = document.getElementById('edit-day').value;
  const breakfast = document.getElementById('edit-breakfast').value.trim();
  const lunch = document.getElementById('edit-lunch').value.trim();
  const snacks = document.getElementById('edit-snacks').value.trim();
  const dinner = document.getElementById('edit-dinner').value.trim();

  try {
    await api.mess.update(currentHall, day, breakfast, lunch, snacks, dinner);
    closeModal();
    showAlert(`Successfully updated the menu for ${day}!`, 'success');
    loadMessMenu();
  } catch (error) {
    showAlert(error.message || 'Failed to update mess menu');
  }
}
