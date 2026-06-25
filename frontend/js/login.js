import { api, getSession } from './api.js';

// Redirect to dashboard if session already exists
const currentSession = getSession();
if (currentSession) {
  window.location.href = 'dashboard.html';
}

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const alertContainer = document.getElementById('alert-container');

const toggleRegister = document.getElementById('toggle-register');
const toggleLogin = document.getElementById('toggle-login');

// Toggle between Login & Register forms
toggleRegister.addEventListener('click', (e) => {
  e.preventDefault();
  loginForm.style.display = 'none';
  registerForm.style.display = 'block';
  clearAlerts();
});

toggleLogin.addEventListener('click', (e) => {
  e.preventDefault();
  registerForm.style.display = 'none';
  loginForm.style.display = 'block';
  clearAlerts();
});

// Alert helpers
function showAlert(message, type = 'danger') {
  alertContainer.innerHTML = `
    <div class="alert alert-${type}">
      <span>${message}</span>
    </div>
  `;
}

function clearAlerts() {
  alertContainer.innerHTML = '';
}

// Login handler
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearAlerts();
  
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;

  try {
    const user = await api.auth.login(username, password);
    showAlert(`Welcome back, ${user.name}! Redirecting...`, 'success');
    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 1000);
  } catch (error) {
    showAlert(error.message || 'Login failed. Please check credentials.');
  }
});

// Register handler
registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearAlerts();

  const name = document.getElementById('reg-name').value.trim();
  const username = document.getElementById('reg-username').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const role = document.getElementById('reg-role').value;

  // Client-side IIT KGP Email Check
  const kgpEmailRegex = /^[a-zA-Z0-9._%+-]+@(?:[a-zA-Z0-9-]+\.)?kgpian\.iitkgp\.ac\.in$/;
  if (!kgpEmailRegex.test(email)) {
    showAlert('You must register with a valid official IIT Kharagpur email address (@kgpian.iitkgp.ac.in).');
    return;
  }

  try {
    await api.auth.register(name, username, email, password, role);
    showAlert('Account created successfully! Please sign in.', 'success');
    
    // Switch to login form and pre-fill username
    registerForm.reset();
    registerForm.style.display = 'none';
    loginForm.style.display = 'block';
    document.getElementById('login-username').value = username;
  } catch (error) {
    showAlert(error.message || 'Registration failed.');
  }
});
