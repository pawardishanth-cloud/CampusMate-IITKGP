import { api, checkAuth } from './api.js';

// Verify session
const user = checkAuth();

let allPermissions = [];

if (user) {
  // Populate user credentials
  document.getElementById('nav-username').textContent = user.name;
  document.getElementById('nav-role').textContent = user.role;

  // Bind logout button
  document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    api.auth.logout();
  });

  // Display admin controls
  if (user.role === 'admin') {
    document.getElementById('upload-panel').style.display = 'block';
    document.getElementById('docs-grid-span').style.gridColumn = 'span 1';
    document.getElementById('permission-form').addEventListener('submit', handleCreatePermission);
  }

  // Initial load
  loadPermissions();
}

function showAlert(message, type = 'danger') {
  const container = document.getElementById('alert-container');
  if (container) {
    container.innerHTML = `
      <div class="alert alert-${type}">
        <span>${message}</span>
      </div>
    `;
  }
}

function clearAlerts() {
  const container = document.getElementById('alert-container');
  if (container) {
    container.innerHTML = '';
  }
}

// Load permissions from backend
async function loadPermissions() {
  try {
    allPermissions = await api.permissions.getAll();
    document.getElementById('docs-count').textContent = `${allPermissions.length} Documents`;
    renderPermissions();
  } catch (error) {
    console.error('Failed to load permissions:', error);
  }
}

// Create new permission entry
async function handleCreatePermission(e) {
  e.preventDefault();
  clearAlerts();

  const title = document.getElementById('doc-title').value.trim();
  const fileName = document.getElementById('doc-name').value.trim();
  const fileUrl = document.getElementById('doc-url').value.trim();

  try {
    await api.permissions.create({ title, fileName, fileUrl });
    showAlert('Document published successfully!', 'success');
    
    document.getElementById('permission-form').reset();
    setTimeout(() => {
      clearAlerts();
      loadPermissions();
    }, 1200);
  } catch (error) {
    showAlert(error.message || 'Failed to post document.');
  }
}

// Render permissions list
function renderPermissions() {
  const container = document.getElementById('permissions-list-container');
  
  if (allPermissions.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; color: var(--text-muted); padding: 2rem 0;">
        <span style="font-size: 2.5rem; display: block; margin-bottom: 0.5rem;">📄</span>
        No documents uploaded yet.
      </div>
    `;
    return;
  }

  container.innerHTML = '';
  allPermissions.forEach(doc => {
    const item = document.createElement('div');
    item.className = 'permission-item';

    item.innerHTML = `
      <div style="min-width: 0; flex-grow: 1; padding-right: 1rem;">
        <h4 style="font-size: 1.1rem; color: var(--text-white);">${doc.title}</h4>
        <small style="color: var(--text-muted); font-size: 0.8rem;">
          File: <strong>${doc.fileName}</strong> | Posted by: ${doc.owner}
        </small>
      </div>
      <div>
        <a href="${doc.fileUrl}" target="_blank" class="btn-custom btn-primary-kgp" style="padding: 0.45rem 1rem; font-size: 0.85rem; text-decoration: none;">
          Download
        </a>
      </div>
    `;

    container.appendChild(item);
  });
}
