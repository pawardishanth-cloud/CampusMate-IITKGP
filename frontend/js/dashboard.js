import { api, checkAuth } from './api.js';

// Verify session
const user = checkAuth();
if (user) {
  // Populate user credentials
  document.getElementById('nav-username').textContent = user.name;
  document.getElementById('nav-role').textContent = user.role;
  document.getElementById('welcome-title').textContent = `Welcome back, ${user.name}!`;

  // Bind logout button
  document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    api.auth.logout();
  });

  // Load dashboard statistics
  loadStatistics();
}

async function loadStatistics() {
  try {
    // Tasks stats
    const tasks = await api.tasks.getAll();
    const activeTasks = tasks.filter(t => t.status !== 'Completed').length;
    document.getElementById('stat-tasks').textContent = `${activeTasks} Active`;

    // Events stats
    const events = await api.events.getAll();
    const upcomingEvents = events.filter(e => e.status === 'Upcoming').length;
    document.getElementById('stat-events').textContent = `${upcomingEvents} Upcoming`;

    // Complaints stats
    const complaints = await api.complaints.getAll();
    const activeComplaints = complaints.filter(c => c.status !== 'Resolved').length;
    document.getElementById('stat-complaints').textContent = `${activeComplaints} Active`;
  } catch (error) {
    console.error('Failed to load dashboard statistics:', error);
  }
}
