import { api, checkAuth } from './api.js';

// Verify session
const user = checkAuth();

let allTasks = [];
let currentFilter = 'all'; // 'all', 'my', 'public', 'private'

if (user) {
  // Populate user credentials
  document.getElementById('nav-username').textContent = user.name;
  document.getElementById('nav-role').textContent = user.role;

  // Bind logout button
  document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    api.auth.logout();
  });

  // Initial load
  loadTasks();

  // Bind form submission
  document.getElementById('task-form').addEventListener('submit', handleCreateTask);

  // Bind Search bar
  document.getElementById('task-search').addEventListener('input', renderTasksList);

  // Bind filter tabs
  setupFilterTabs();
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

// Fetch tasks
async function loadTasks() {
  try {
    allTasks = await api.tasks.getAll();
    renderTasksList();
  } catch (error) {
    showAlert('Failed to connect to backend api. Make sure server is running.');
  }
}

// Create new task
async function handleCreateTask(e) {
  e.preventDefault();
  clearAlerts();

  const textInput = document.getElementById('task-text');
  const visibilitySelect = document.getElementById('task-visibility');

  const text = textInput.value.trim();
  const visibility = visibilitySelect.value;

  try {
    await api.tasks.create(text, visibility);
    textInput.value = '';
    loadTasks();
  } catch (error) {
    showAlert(error.message || 'Failed to create task.');
  }
}

// Set up filter buttons
function setupFilterTabs() {
  const tabs = {
    'btn-filter-all': 'all',
    'btn-filter-my': 'my',
    'btn-filter-public': 'public',
    'btn-filter-private': 'private'
  };

  Object.entries(tabs).forEach(([id, value]) => {
    document.getElementById(id).addEventListener('click', (e) => {
      // Toggle active styling
      Object.keys(tabs).forEach(tabId => {
        document.getElementById(tabId).classList.remove('btn-active');
      });
      e.target.classList.add('btn-active');

      currentFilter = value;
      renderTasksList();
    });
  });
}

// Render task list
function renderTasksList() {
  const container = document.getElementById('tasks-list-container');
  const searchQuery = document.getElementById('task-search').value.toLowerCase().trim();

  // Apply filters
  let filtered = allTasks;

  if (currentFilter === 'my') {
    filtered = allTasks.filter(t => t.owner === user.username);
  } else if (currentFilter === 'public') {
    filtered = allTasks.filter(t => t.visibility === 'public');
  } else if (currentFilter === 'private') {
    filtered = allTasks.filter(t => t.visibility === 'private');
  }

  // Apply search query
  if (searchQuery) {
    filtered = filtered.filter(t => t.text.toLowerCase().includes(searchQuery));
  }

  // Handle empty state
  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; color: var(--text-muted); padding: 2rem 0;">
        <span style="font-size: 2.5rem; display: block; margin-bottom: 0.5rem;">🍃</span>
        No tasks matches your filters.
      </div>
    `;
    return;
  }

  // Generate task items
  container.innerHTML = '';
  filtered.forEach(task => {
    const taskEl = document.createElement('div');
    taskEl.className = `task-item ${task.status === 'Completed' ? 'completed' : ''}`;
    
    // Check if requester has modification rights (owner or admin)
    const canModify = task.owner === user.username || user.role === 'admin';

    taskEl.innerHTML = `
      <div style="flex-grow: 1; min-width: 0; padding-right: 1rem;">
        <p class="task-text ${task.status === 'Completed' ? 'completed' : ''}" style="font-weight: 500; font-size: 1.05rem; word-wrap: break-word;">
          ${task.text}
        </p>
        <div class="task-meta">
          <span class="badge-visibility badge-${task.visibility}">
            ${task.visibility}
          </span>
          <span class="badge-status status-${task.status.toLowerCase().replace(' ', '')}" style="cursor: ${canModify ? 'pointer' : 'default'};" data-action="toggle-status" data-id="${task.id}" data-status="${task.status}">
            ${task.status === 'Pending' ? '⏳ Pending' : task.status === 'In Progress' ? '🚧 In Progress' : '✔ Completed'}
          </span>
          <small style="color: var(--text-muted);">by ${task.owner}</small>
        </div>
      </div>
      <div style="display: flex; gap: 0.5rem;">
        ${canModify ? `
          <button class="btn-custom btn-outline-kgp" style="padding: 0.4rem 0.75rem; font-size: 0.8rem;" data-action="edit" data-id="${task.id}" data-text="${task.text.replace(/"/g, '&quot;')}">Edit</button>
          <button class="btn-custom btn-danger-kgp" style="padding: 0.4rem 0.75rem; font-size: 0.8rem;" data-action="delete" data-id="${task.id}">Delete</button>
        ` : ''}
      </div>
    `;

    container.appendChild(taskEl);
  });

  // Bind event listeners on task buttons
  container.addEventListener('click', handleTaskAction);
}

// Handle task modifications
async function handleTaskAction(e) {
  const target = e.target;
  const action = target.dataset.action || target.parentElement?.dataset.action;
  const id = target.dataset.id || target.parentElement?.dataset.id;

  if (!action || !id) return;

  if (action === 'toggle-status') {
    const currentStatus = target.dataset.status;
    let nextStatus = 'Pending';
    if (currentStatus === 'Pending') nextStatus = 'In Progress';
    else if (currentStatus === 'In Progress') nextStatus = 'Completed';

    try {
      await api.tasks.update(id, nextStatus);
      loadTasks();
    } catch (error) {
      showAlert(error.message || 'Unauthorized to modify status');
    }
  }

  if (action === 'edit') {
    const originalText = target.dataset.text;
    const newText = prompt('Edit task details:', originalText);
    if (newText === null) return;
    const trimmed = newText.trim();
    if (!trimmed) {
      alert('Task description cannot be empty.');
      return;
    }

    try {
      await api.tasks.update(id, undefined, trimmed);
      loadTasks();
    } catch (error) {
      showAlert(error.message || 'Unauthorized to edit task');
    }
  }

  if (action === 'delete') {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
      await api.tasks.delete(id);
      loadTasks();
    } catch (error) {
      showAlert(error.message || 'Unauthorized to delete task');
    }
  }
}
