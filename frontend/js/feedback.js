import { api, checkAuth } from './api.js';

// Verify session
const user = checkAuth();

let allFeedback = [];
let selectedRating = 0;

if (user) {
  // Populate user credentials
  document.getElementById('nav-username').textContent = user.name;
  document.getElementById('nav-role').textContent = user.role;

  // Bind logout button
  document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    api.auth.logout();
  });

  // Setup interactive star rating
  setupStarRating();

  // Bind form submit
  document.getElementById('feedback-form').addEventListener('submit', handleCreateFeedback);

  // Initial load
  loadFeedback();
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

// Star rating behavior
function setupStarRating() {
  const stars = document.querySelectorAll('#star-container .star');
  const ratingInput = document.getElementById('feedback-rating');

  stars.forEach(star => {
    star.addEventListener('click', (e) => {
      const val = Number(e.target.dataset.value);
      selectedRating = val;
      ratingInput.value = val;

      // Update styling
      stars.forEach(s => {
        const starVal = Number(s.dataset.value);
        if (starVal <= val) {
          s.classList.add('active');
        } else {
          s.classList.remove('active');
        }
      });
    });
  });
}

// Load feedback list
async function loadFeedback() {
  try {
    allFeedback = await api.feedback.getAll();
    renderFeedback();
  } catch (error) {
    console.error('Failed to load feedback:', error);
  }
}

// Submit review
async function handleCreateFeedback(e) {
  e.preventDefault();
  clearAlerts();

  const commentInput = document.getElementById('feedback-comment');
  const comment = commentInput.value.trim();

  if (selectedRating === 0) {
    showAlert('Please select a star rating (1-5 stars).');
    return;
  }

  try {
    await api.feedback.create({ rating: selectedRating, comment });
    showAlert('Thank you for your feedback!', 'success');

    // Reset input states
    commentInput.value = '';
    selectedRating = 0;
    document.getElementById('feedback-rating').value = 0;
    
    document.querySelectorAll('#star-container .star').forEach(s => {
      s.classList.remove('active');
    });

    setTimeout(() => {
      clearAlerts();
      loadFeedback();
    }, 1200);
  } catch (error) {
    showAlert(error.message || 'Failed to submit review.');
  }
}

// Render reviews
function renderFeedback() {
  const container = document.getElementById('feedback-list-container');

  if (allFeedback.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; color: var(--text-muted); padding: 2rem 0;">
        <span style="font-size: 2.5rem; display: block; margin-bottom: 0.5rem;">💬</span>
        No reviews posted yet. Be the first to share!
      </div>
    `;
    return;
  }

  container.innerHTML = '';
  // Show newest reviews first
  const sorted = [...allFeedback].sort((a, b) => b.createdAt - a.createdAt);

  sorted.forEach(review => {
    const card = document.createElement('div');
    card.className = 'glass-card feedback-card';
    card.style.background = 'rgba(0, 0, 0, 0.15)';
    card.style.padding = '1rem 1.25rem';

    // Generate star symbols (e.g. ★★★☆☆)
    const goldStars = '★'.repeat(review.rating);
    const darkStars = '☆'.repeat(5 - review.rating);

    card.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
        <span style="color: var(--kgp-gold); font-size: 1.15rem; font-weight: 700; letter-spacing: 0.05em;">
          ${goldStars}<span style="color: #3b4e6d;">${darkStars}</span>
        </span>
        <small style="color: var(--text-muted);">by ${review.owner}</small>
      </div>
      <p style="color: var(--text-muted); font-size: 0.92rem; line-height: 1.4; word-wrap: break-word;">${review.comment}</p>
    `;

    container.appendChild(card);
  });
}
