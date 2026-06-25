import { api, checkAuth } from './api.js';

// Verify session
const user = checkAuth();

let allEvents = [];
let formVisible = false;

if (user) {
  // Populate user credentials
  document.getElementById('nav-username').textContent = user.name;
  document.getElementById('nav-role').textContent = user.role;

  // Bind logout button
  document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    api.auth.logout();
  });

  // Display Coordinator/Admin tools
  if (user.role === 'admin' || user.role === 'coordinator') {
    const controls = document.getElementById('coordinator-controls');
    controls.style.display = 'block';
    
    const formToggle = document.getElementById('toggle-event-form-btn');
    formToggle.addEventListener('click', toggleEventForm);

    document.getElementById('event-form').addEventListener('submit', handleCreateEvent);
  }

  // Search filter binding
  document.getElementById('event-search').addEventListener('input', renderEvents);

  // Initial load
  loadEvents();
}

function showAlert(message, type = 'danger') {
  const container = document.getElementById('form-alert-container');
  if (container) {
    container.innerHTML = `
      <div class="alert alert-${type}">
        <span>${message}</span>
      </div>
    `;
  }
}

function toggleEventForm() {
  const formContainer = document.getElementById('event-form-container');
  const listSpan = document.getElementById('events-grid-span');
  const toggleBtn = document.getElementById('toggle-event-form-btn');

  formVisible = !formVisible;
  if (formVisible) {
    formContainer.style.display = 'block';
    listSpan.style.gridColumn = 'span 1';
    toggleBtn.textContent = 'Hide Form';
    toggleBtn.classList.remove('btn-gold-kgp');
    toggleBtn.classList.add('btn-outline-kgp');
  } else {
    formContainer.style.display = 'none';
    listSpan.style.gridColumn = 'span 2';
    toggleBtn.textContent = '+ Create Event';
    toggleBtn.classList.remove('btn-outline-kgp');
    toggleBtn.classList.add('btn-gold-kgp');
  }
}

// Load all events
async function loadEvents() {
  try {
    allEvents = await api.events.getAll();
    renderEvents();
  } catch (error) {
    console.error('Failed to load events:', error);
  }
}

// Create new event
async function handleCreateEvent(e) {
  e.preventDefault();
  
  const title = document.getElementById('event-title').value.trim();
  const description = document.getElementById('event-description').value.trim();
  const clubName = document.getElementById('event-club').value.trim();
  const dateVal = document.getElementById('event-date').value;
  const venue = document.getElementById('event-venue').value.trim();
  const fee = document.getElementById('event-fee').value.trim() || 'Free';

  try {
    // Convert local datetime input value to custom readable string
    const formattedDate = new Date(dateVal).toLocaleString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    await api.events.create({
      title,
      description,
      clubName,
      date: formattedDate,
      venue,
      fee
    });

    document.getElementById('event-form').reset();
    showAlert('Event published successfully!', 'success');
    setTimeout(() => {
      if (document.getElementById('form-alert-container')) {
        document.getElementById('form-alert-container').innerHTML = '';
      }
      toggleEventForm();
      loadEvents();
    }, 1200);
  } catch (error) {
    showAlert(error.message || 'Failed to publish event.');
  }
}

// Render events list
function renderEvents() {
  const container = document.getElementById('events-list-container');
  const query = document.getElementById('event-search').value.toLowerCase().trim();

  let filtered = allEvents;
  if (query) {
    filtered = allEvents.filter(e => 
      e.title.toLowerCase().includes(query) ||
      e.description.toLowerCase().includes(query) ||
      e.clubName.toLowerCase().includes(query)
    );
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; color: var(--text-muted); padding: 3rem 0;">
        <span style="font-size: 3rem; display: block; margin-bottom: 0.5rem;">📅</span>
        No events found matching your query.
      </div>
    `;
    return;
  }

  container.innerHTML = '';
  filtered.forEach(event => {
    const card = document.createElement('div');
    card.className = 'glass-card event-card';
    card.style.background = 'rgba(0, 0, 0, 0.15)';
    card.style.padding = '1.5rem';

    const isAuthorized = user.role === 'admin' || user.role === 'coordinator';

    card.innerHTML = `
      <div class="event-header">
        <div>
          <span style="color: var(--kgp-gold); font-size: 0.85rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;">
            ${event.clubName}
          </span>
          <h3 style="margin-top: 0.25rem; font-size: 1.35rem;">${event.title}</h3>
        </div>
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <span class="badge-status status-completed" style="background: rgba(0, 242, 254, 0.12); color: var(--kgp-accent);">
            ${event.status}
          </span>
          ${isAuthorized ? `
            <button class="btn-custom btn-danger-kgp" style="padding: 0.35rem 0.65rem; font-size: 0.75rem;" data-action="delete" data-id="${event.id}">Delete</button>
          ` : ''}
        </div>
      </div>
      
      <p style="color: var(--text-muted); margin-bottom: 1.25rem; font-size: 0.95rem; line-height: 1.5; white-space: pre-wrap;">${event.description}</p>
      
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem; font-size: 0.9rem; padding-top: 0.75rem; border-top: 1px solid var(--border-glass); color: var(--text-muted);">
        <div>📅 <strong>Date:</strong> ${event.date}</div>
        <div>📍 <strong>Venue:</strong> ${event.venue}</div>
        <div>💰 <strong>Fee:</strong> ${event.fee}</div>
      </div>
    `;

    container.appendChild(card);
  });

  // Bind event listeners on delete actions
  container.addEventListener('click', handleEventAction);
}

// Handle event actions
async function handleEventAction(e) {
  const target = e.target;
  if (target.dataset.action === 'delete') {
    if (!confirm('Are you sure you want to delete this event?')) return;
    const id = target.dataset.id;
    try {
      await api.events.delete(id);
      loadEvents();
    } catch (error) {
      alert(error.message || 'Failed to delete event.');
    }
  }
}
