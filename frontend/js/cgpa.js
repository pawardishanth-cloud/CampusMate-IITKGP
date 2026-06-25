import { checkAuth, api } from './api.js';

// Verify session
const user = checkAuth();

if (user) {
  // Populate user credentials
  document.getElementById('nav-username').textContent = user.name;
  document.getElementById('nav-role').textContent = user.role;

  // Bind logout button
  document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    api.auth.logout();
  });

  // Init panel switching
  setupTabPanels();

  // Load calculations
  initSgpaCalculator();
  initCgpaCalculator();
}

// Switching SGPA / CGPA Panels
function setupTabPanels() {
  const tabs = document.querySelectorAll('.calc-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Toggle active classes
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const targetId = tab.getAttribute('data-target');
      document.querySelectorAll('.calc-panel').forEach(panel => {
        panel.classList.remove('active');
      });
      document.getElementById(targetId).classList.add('active');
    });
  });
}

// --- SGPA CALCULATOR LOGIC ---
let sgpaCourses = [];

function initSgpaCalculator() {
  // Load initial courses from localStorage
  const saved = localStorage.getItem('kgpCampusMateCourses');
  if (saved) {
    try {
      sgpaCourses = JSON.parse(saved);
    } catch (e) {
      sgpaCourses = [];
    }
  }

  // Bind form submission
  document.getElementById('sgpa-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const subject = document.getElementById('sgpa-subject').value.trim();
    const credits = parseInt(document.getElementById('sgpa-credits').value);
    const gradeVal = parseInt(document.getElementById('sgpa-grade').value);
    
    // Map grade value to grade letter
    const gradeLetterMap = {
      10: 'EX',
      9: 'A',
      8: 'B',
      7: 'C',
      6: 'D',
      5: 'P',
      0: 'F'
    };

    const newCourse = {
      id: Date.now().toString(),
      subject,
      credits,
      gradeVal,
      gradeLetter: gradeLetterMap[gradeVal] || 'EX'
    };

    sgpaCourses.push(newCourse);
    saveSgpaCourses();
    renderSgpa();
    document.getElementById('sgpa-form').reset();
  });

  renderSgpa();
}

function saveSgpaCourses() {
  localStorage.setItem('kgpCampusMateCourses', JSON.stringify(sgpaCourses));
}

function renderSgpa() {
  const tbody = document.getElementById('sgpa-table-body');
  tbody.innerHTML = '';

  let totalCredits = 0;
  let totalGradePoints = 0;

  if (sgpaCourses.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 2rem;">
          No courses added yet. Fill the form to add.
        </td>
      </tr>
    `;
    document.getElementById('sgpa-result').textContent = '0.00';
    document.getElementById('sgpa-status').textContent = 'Enter courses to calculate';
    document.getElementById('sgpa-credits-sum').textContent = 'Total Credits: 0';
    return;
  }

  sgpaCourses.forEach(course => {
    totalCredits += course.credits;
    totalGradePoints += (course.credits * course.gradeVal);

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-weight: 600;">${course.subject}</td>
      <td>${course.credits}</td>
      <td><span class="role-badge" style="background: rgba(0, 242, 254, 0.2); color: var(--kgp-accent); border: 1px solid var(--kgp-accent);">${course.gradeLetter}</span></td>
      <td>${course.gradeVal}</td>
      <td>
        <button class="remove-row-btn" data-id="${course.id}">&times;</button>
      </td>
    `;

    tr.querySelector('.remove-row-btn').addEventListener('click', () => {
      sgpaCourses = sgpaCourses.filter(c => c.id !== course.id);
      saveSgpaCourses();
      renderSgpa();
    });

    tbody.appendChild(tr);
  });

  const sgpa = totalCredits > 0 ? (totalGradePoints / totalCredits) : 0;
  document.getElementById('sgpa-result').textContent = sgpa.toFixed(2);
  document.getElementById('sgpa-credits-sum').textContent = `Total Credits: ${totalCredits}`;

  // Set status message
  let statusText = 'Keep working hard!';
  if (sgpa >= 9.0) statusText = '🌟 Dean\'s List Class! Elite Performance!';
  else if (sgpa >= 8.0) statusText = '🔥 Great performance! Keep it up!';
  else if (sgpa >= 7.0) statusText = '👍 Good standing. Aim higher!';
  else if (sgpa >= 6.0) statusText = '📈 Satisfactory. Scope for improvement.';
  else if (sgpa > 0) statusText = '⚠️ Academic Warning. Consult your advisor.';
  document.getElementById('sgpa-status').textContent = statusText;
}

// --- CGPA CALCULATOR LOGIC ---
let cgpaSemesters = [];

function initCgpaCalculator() {
  // Load semesters from localStorage
  const saved = localStorage.getItem('kgpCampusMateSemesters');
  if (saved) {
    try {
      cgpaSemesters = JSON.parse(saved);
    } catch (e) {
      cgpaSemesters = [];
    }
  }

  // Bind form submission
  document.getElementById('cgpa-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const semesterName = document.getElementById('cgpa-sem').value.trim();
    const sgpa = parseFloat(document.getElementById('cgpa-sgpa').value);
    const credits = parseInt(document.getElementById('cgpa-credits-input').value);

    const newSem = {
      id: Date.now().toString(),
      name: semesterName,
      sgpa,
      credits
    };

    cgpaSemesters.push(newSem);
    saveCgpaSemesters();
    renderCgpa();
    document.getElementById('cgpa-form').reset();
  });

  renderCgpa();
}

function saveCgpaSemesters() {
  localStorage.setItem('kgpCampusMateSemesters', JSON.stringify(cgpaSemesters));
}

function renderCgpa() {
  const tbody = document.getElementById('cgpa-table-body');
  tbody.innerHTML = '';

  let totalCredits = 0;
  let totalWeightedPoints = 0;

  if (cgpaSemesters.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 2rem;">
          No semesters added yet. Fill the form to add.
        </td>
      </tr>
    `;
    document.getElementById('cgpa-result').textContent = '0.00';
    document.getElementById('cgpa-status').textContent = 'Enter semesters to calculate';
    document.getElementById('cgpa-credits-sum').textContent = 'Total Credits: 0';
    return;
  }

  cgpaSemesters.forEach(sem => {
    totalCredits += sem.credits;
    const weighted = sem.sgpa * sem.credits;
    totalWeightedPoints += weighted;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-weight: 600;">${sem.name}</td>
      <td>${sem.sgpa.toFixed(2)}</td>
      <td>${sem.credits}</td>
      <td>${weighted.toFixed(2)}</td>
      <td>
        <button class="remove-row-btn" data-id="${sem.id}">&times;</button>
      </td>
    `;

    tr.querySelector('.remove-row-btn').addEventListener('click', () => {
      cgpaSemesters = cgpaSemesters.filter(s => s.id !== sem.id);
      saveCgpaSemesters();
      renderCgpa();
    });

    tbody.appendChild(tr);
  });

  const cgpa = totalCredits > 0 ? (totalWeightedPoints / totalCredits) : 0;
  document.getElementById('cgpa-result').textContent = cgpa.toFixed(2);
  document.getElementById('cgpa-credits-sum').textContent = `Total Cumulative Credits: ${totalCredits}`;

  // Set status message
  let statusText = 'Progress is progress!';
  if (cgpa >= 9.0) statusText = '👑 Top-tier Academic Excellence!';
  else if (cgpa >= 8.0) statusText = '⚡ Solid cumulative GPA. Excellent stand.';
  else if (cgpa >= 7.0) statusText = '✨ Good standing in the department.';
  else if (cgpa >= 6.0) statusText = '📚 Fair cumulative GPA. Stay focused!';
  else if (cgpa > 0) statusText = '⚠️ Keep working to clear backlogs / improve.';
  document.getElementById('cgpa-status').textContent = statusText;
}
