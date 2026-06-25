import { api, checkAuth } from './api.js';

// Verify session
const user = checkAuth();

let allSlots = [];
let currentDayFilter = 'All';

if (user) {
  // Populate user credentials
  document.getElementById('nav-username').textContent = user.name;
  document.getElementById('nav-role').textContent = user.role;

  // Bind logout button
  document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    api.auth.logout();
  });

  // Load timetable slots
  loadTimetable();

  // Bind form submission
  document.getElementById('slot-form').addEventListener('submit', handleAddSlot);

  // Bind Day navigation tabs
  setupTabs();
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

// Fetch slots from backend
async function loadTimetable() {
  try {
    allSlots = await api.timetable.get();
    renderTimetable();
  } catch (error) {
    showAlert('Failed to connect to server. Ensure that MongoDB and the backend are running.');
  }
}

// Render schedule list
function renderTimetable() {
  const display = document.getElementById('timetable-display');
  display.innerHTML = '';

  // Sort slots by time (naive sorting but helpful)
  const sortedSlots = [...allSlots].sort((a, b) => a.time.localeCompare(b.time));

  // Filter slots
  const filteredSlots = currentDayFilter === 'All' 
    ? sortedSlots 
    : sortedSlots.filter(slot => slot.day === currentDayFilter);

  if (filteredSlots.length === 0) {
    display.innerHTML = `
      <div class="glass-card" style="grid-column: 1 / -1; text-align: center; color: var(--text-muted); padding: 3rem;">
        <span style="font-size: 3rem; display: block; margin-bottom: 1rem;">📭</span>
        <p>No classes scheduled for ${currentDayFilter === 'All' ? 'any day' : currentDayFilter}.</p>
      </div>
    `;
    return;
  }

  filteredSlots.forEach(slot => {
    const card = document.createElement('div');
    card.className = 'slot-card';
    card.innerHTML = `
      <div class="slot-time">⏰ ${slot.time}</div>
      <div class="slot-subject">${slot.subject}</div>
      <div class="slot-classroom">📍 Venue: ${slot.classroom || 'Not Specified'}</div>
      <div style="font-size: 0.8rem; color: var(--kgp-gold); margin-top: 0.5rem; text-transform: uppercase; font-weight: 600;">
        📅 ${slot.day}
      </div>
      <button class="delete-slot-btn" data-id="${slot._id}">&times;</button>
    `;

    // Deletion handler
    card.querySelector('.delete-slot-btn').addEventListener('click', async () => {
      if (confirm('Delete this class slot?')) {
        try {
          await api.timetable.delete(slot._id);
          loadTimetable(); // reload list
        } catch (error) {
          showAlert(error.message || 'Failed to delete timetable slot');
        }
      }
    });

    display.appendChild(card);
  });
}

// Add slot form handler
async function handleAddSlot(e) {
  e.preventDefault();
  clearAlerts();

  const day = document.getElementById('slot-day').value;
  const subject = document.getElementById('slot-subject').value.trim();
  const time = document.getElementById('slot-time').value.trim();
  const classroom = document.getElementById('slot-classroom').value.trim();

  try {
    await api.timetable.create(day, subject, time, classroom);
    document.getElementById('slot-form').reset();
    showAlert('Class slot added successfully!', 'success');
    loadTimetable();
  } catch (error) {
    showAlert(error.message || 'Failed to add timetable slot');
  }
}

// Set up navigation day tabs
function setupTabs() {
  const tabs = document.querySelectorAll('.day-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Remove active from all
      tabs.forEach(t => t.classList.remove('active'));
      // Add active to current
      tab.classList.add('active');
      currentDayFilter = tab.getAttribute('data-day');
      renderTimetable();
    });
  });
}
