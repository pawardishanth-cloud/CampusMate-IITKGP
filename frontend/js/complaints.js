import { api, checkAuth } from './api.js';

// Verify session
const user = checkAuth();

let allComplaints = [];

if (user) {
  // Populate user credentials
  document.getElementById('nav-username').textContent = user.name;
  document.getElementById('nav-role').textContent = user.role;

  // Bind logout button
  document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    api.auth.logout();
  });

  // Bind form submit
  document.getElementById('complaint-form').addEventListener('submit', handleCreateComplaint);

  // Initial load
  loadComplaints();
}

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

// Load complaints from backend
async function loadComplaints() {
  try {
    allComplaints = await api.complaints.getAll();
    document.getElementById('total-complaints-count').textContent = `${allComplaints.length} Filed`;
    renderComplaints();
  } catch (error) {
    console.error('Failed to load complaints:', error);
  }
}

// Create new complaint
async function handleCreateComplaint(e) {
  e.preventDefault();
  clearAlerts();

  const titleInput = document.getElementById('complaint-title');
  const categorySelect = document.getElementById('complaint-category');
  const descriptionInput = document.getElementById('complaint-description');

  const title = titleInput.value.trim();
  const category = categorySelect.value;
  const description = descriptionInput.value.trim();

  try {
    await api.complaints.create({ title, category, description });
    showAlert('Grievance filed successfully!', 'success');
    
    // Reset forms and reload
    titleInput.value = '';
    descriptionInput.value = '';
    
    setTimeout(() => {
      clearAlerts();
      loadComplaints();
    }, 1200);
  } catch (error) {
    showAlert(error.message || 'Failed to file grievance.');
  }
}

// Render complaints list
function renderComplaints() {
  const container = document.getElementById('complaints-list-container');
  
  if (allComplaints.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; color: var(--text-muted); padding: 2rem 0;">
        <span style="font-size: 2.5rem; display: block; margin-bottom: 0.5rem;">📣</span>
        No grievances filed yet.
      </div>
    `;
    return;
  }

  container.innerHTML = '';
  allComplaints.forEach(complaint => {
    const card = document.createElement('div');
    card.className = 'glass-card complaint-card';
    card.style.background = 'rgba(0, 0, 0, 0.15)';
    card.style.padding = '1.25rem';

    const likes = complaint.likes || [];
    const hasLiked = likes.includes(user.username);
    const isAdmin = user.role === 'admin';

    card.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem; flex-wrap: wrap; gap: 0.5rem;">
        <div>
          <span style="color: var(--kgp-gold); font-size: 0.75rem; font-weight: 700; text-transform: uppercase;">
            ${complaint.category}
          </span>
          <h4 style="margin-top: 0.15rem; font-size: 1.15rem;">${complaint.title}</h4>
        </div>
        <div>
          ${isAdmin ? `
            <select class="form-control" style="padding: 0.25rem 0.5rem; font-size: 0.8rem; background: rgba(0,0,0,0.5); cursor: pointer;" data-action="change-status" data-id="${complaint.id}">
              <option value="Pending" ${complaint.status === 'Pending' ? 'selected' : ''}>Pending</option>
              <option value="Under Review" ${complaint.status === 'Under Review' ? 'selected' : ''}>Under Review</option>
              <option value="Resolved" ${complaint.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
            </select>
          ` : `
            <span class="badge-status status-${complaint.status.toLowerCase().replace(' ', '')}">
              ${complaint.status}
            </span>
          `}
        </div>
      </div>
      
      <p style="color: var(--text-muted); font-size: 0.9rem; line-height: 1.4; margin-bottom: 1rem; white-space: pre-wrap;">${complaint.description}</p>
      
      <div style="display: flex; align-items: center; justify-content: space-between; border-top: 1px solid var(--border-glass); padding-top: 0.75rem;">
        <span style="font-size: 0.8rem; color: var(--text-muted);">Filed by: <strong>${complaint.owner}</strong></span>
        <button class="btn-custom ${hasLiked ? 'btn-gold-kgp' : 'btn-outline-kgp'}" style="padding: 0.35rem 0.75rem; font-size: 0.8rem;" data-action="react" data-id="${complaint.id}">
          👍 ${likes.length} ${hasLiked ? 'Liked' : 'Like'}
        </button>
      </div>
    `;

    container.appendChild(card);
  });

  // Bind event listeners on card actions
  container.addEventListener('click', handleComplaintAction);
  container.addEventListener('change', handleStatusChange);
}

// Handle Reactions (Upvotes)
async function handleComplaintAction(e) {
  const target = e.target;
  if (target.dataset.action === 'react') {
    const id = target.dataset.id;
    try {
      await api.complaints.react(id);
      loadComplaints();
    } catch (error) {
      console.error('Failed to react:', error);
    }
  }
}

// Handle Status Changes (Admins Only)
async function handleStatusChange(e) {
  const target = e.target;
  if (target.dataset.action === 'change-status') {
    const id = target.dataset.id;
    const newStatus = target.value;
    try {
      await api.complaints.updateStatus(id, newStatus);
      loadComplaints();
    } catch (error) {
      alert(error.message || 'Failed to update status.');
    }
  }
}
