import { checkAuth, api } from './api.js';

// Verify session
const user = checkAuth();

const CONTACTS_DATA = [
  // Emergency
  {
    name: "B.C. Roy Technology Hospital (Emergency)",
    designation: "Emergency Medical Ward",
    category: "Emergency",
    phone: "+91-3222-282631",
    email: "bcroysupt@adm.iitkgp.ac.in",
    location: "Opposite TSG Gymkhana, Campus"
  },
  {
    name: "B.C. Roy Hospital (Ambulance Desk)",
    designation: "Ambulance Services & Dispatch",
    category: "Emergency",
    phone: "+91-3222-282633",
    email: "bcroysupt@adm.iitkgp.ac.in",
    location: "Opposite TSG Gymkhana, Campus"
  },
  {
    name: "B.C. Roy Hospital (Medicine OPD Counter)",
    designation: "OPD Appointments",
    category: "Emergency",
    phone: "+91-3222-282632",
    email: "bcroysupt@adm.iitkgp.ac.in",
    location: "OPD Building, BC Roy Hospital"
  },
  // Gymkhana (TSG)
  {
    name: "Prof. S. R. Kirkpatrick",
    designation: "President, TSG",
    category: "Gymkhana",
    phone: "+91-3222-281181",
    email: "presidenttsg@adm.iitkgp.ac.in",
    location: "Gymkhana Office"
  },
  {
    name: "Student Vice President, TSG",
    designation: "Vice President (VP TSG)",
    category: "Gymkhana",
    phone: "+91-3222-281180",
    email: "vp.tsg@kgpian.iitkgp.ac.in",
    location: "Gymkhana Office (Upper Deck)"
  },
  {
    name: "General Secretary (Technology)",
    designation: "G-Sec Technology TSG",
    category: "Gymkhana",
    phone: "+91-81001-92384",
    email: "gsectech@kgpian.iitkgp.ac.in",
    location: "Technology Students Gymkhana"
  },
  {
    name: "General Secretary (Sports & Games)",
    designation: "G-Sec Sports TSG",
    category: "Gymkhana",
    phone: "+91-99881-22334",
    email: "gsecsports@kgpian.iitkgp.ac.in",
    location: "Technology Students Gymkhana"
  },
  {
    name: "General Secretary (Social & Cultural)",
    designation: "G-Sec Soc-Cult TSG",
    category: "Gymkhana",
    phone: "+91-91223-99445",
    email: "gsecsoccult@kgpian.iitkgp.ac.in",
    location: "Technology Students Gymkhana"
  },
  {
    name: "General Secretary (Student Welfare)",
    designation: "G-Sec Welfare TSG",
    category: "Gymkhana",
    phone: "+91-88992-33445",
    email: "gsecwelfare@kgpian.iitkgp.ac.in",
    location: "Technology Students Gymkhana"
  },
  // Security
  {
    name: "Security Control Room (Main Gate Desk)",
    designation: "24/7 Security Patrol & Emergency Desk",
    category: "Security",
    phone: "+91-3222-282751",
    email: "cso@adm.iitkgp.ac.in",
    location: "Main Gate Security Post"
  },
  {
    name: "Chief Security Officer (CSO)",
    designation: "Security Management & Admin",
    category: "Security",
    phone: "+91-3222-282752",
    email: "cso@adm.iitkgp.ac.in",
    location: "Security Office, Main Building"
  },
  {
    name: "Vikramshila Complex Security Desk",
    designation: "Auditorium & Class Complex Patrol",
    category: "Security",
    phone: "+91-3222-281900",
    email: "cso@adm.iitkgp.ac.in",
    location: "Vikramshila Foyer"
  },
  // HMC
  {
    name: "Chairman, HMC",
    designation: "Hall Management Centre Head",
    category: "HMC",
    phone: "+91-3222-281102",
    email: "chairman@hmc.iitkgp.ac.in",
    location: "HMC Office (Behind Main Building)"
  },
  {
    name: "HMC General Office",
    designation: "Hall Mess Allocations & Accounts",
    category: "HMC",
    phone: "+91-3222-281103",
    email: "office@hmc.iitkgp.ac.in",
    location: "HMC Office"
  },
  // Admin
  {
    name: "Director's Office",
    designation: "Office of the Director, IIT KGP",
    category: "Admin",
    phone: "+91-3222-282002",
    email: "director@iitkgp.ac.in",
    location: "First Floor, Main Building"
  },
  {
    name: "Dean of Student Affairs (DoSA)",
    designation: "Student Affairs & Grievances Desk",
    category: "Admin",
    phone: "+91-3222-282062",
    email: "deansa@adm.iitkgp.ac.in",
    location: "First Floor, Main Building"
  },
  {
    name: "Assistant Registrar (Academic)",
    designation: "Grade Card & Registration Enquiries",
    category: "Admin",
    phone: "+91-3222-282050",
    email: "asstreg@adm.iitkgp.ac.in",
    location: "Academic Section, Main Building"
  }
];

let selectedCategory = 'All';
let searchKeyword = '';

if (user) {
  // Populate user credentials
  document.getElementById('nav-username').textContent = user.name;
  document.getElementById('nav-role').textContent = user.role;

  // Bind logout button
  document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    api.auth.logout();
  });

  // Bind search input
  document.getElementById('contact-search').addEventListener('input', (e) => {
    searchKeyword = e.target.value.toLowerCase().trim();
    renderDirectory();
  });

  // Bind category tabs
  setupCategoryTabs();

  // Initial Render
  renderDirectory();
}

function setupCategoryTabs() {
  const tabs = document.querySelectorAll('.category-btn');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      selectedCategory = tab.getAttribute('data-category');
      renderDirectory();
    });
  });
}

function renderDirectory() {
  const display = document.getElementById('contacts-display');
  display.innerHTML = '';

  // Filter contacts
  const filtered = CONTACTS_DATA.filter(contact => {
    const matchesCategory = (selectedCategory === 'All' || contact.category === selectedCategory);
    
    const matchesSearch = !searchKeyword || 
      contact.name.toLowerCase().includes(searchKeyword) ||
      contact.designation.toLowerCase().includes(searchKeyword) ||
      contact.phone.toLowerCase().includes(searchKeyword) ||
      contact.email.toLowerCase().includes(searchKeyword) ||
      contact.location.toLowerCase().includes(searchKeyword);

    return matchesCategory && matchesSearch;
  });

  if (filtered.length === 0) {
    display.innerHTML = `
      <div class="glass-card" style="grid-column: 1 / -1; text-align: center; color: var(--text-muted); padding: 3rem;">
        <span style="font-size: 3rem; display: block; margin-bottom: 1rem;">🔍</span>
        <p>No contacts found matching your criteria.</p>
      </div>
    `;
    return;
  }

  filtered.forEach(contact => {
    const card = document.createElement('div');
    card.className = 'contact-card';
    
    // Map badges colors
    const categoryColors = {
      Emergency: '#ff6b6b',
      Gymkhana: 'var(--kgp-gold)',
      Security: 'var(--kgp-accent)',
      Admin: '#e84393',
      HMC: '#2ecc71'
    };
    const badgeColor = categoryColors[contact.category] || 'var(--text-white)';

    card.innerHTML = `
      <div style="margin-bottom: 0.75rem;">
        <span class="badge-category" style="color: ${badgeColor}; border-color: ${badgeColor};">${contact.category}</span>
      </div>
      <div class="contact-name">${contact.name}</div>
      <div class="contact-designation">${contact.designation}</div>
      
      <div class="contact-info-row">
        <span>📞</span>
        <a href="tel:${contact.phone}">${contact.phone}</a>
      </div>
      <div class="contact-info-row">
        <span>✉️</span>
        <a href="mailto:${contact.email}">${contact.email}</a>
      </div>
      <div class="contact-info-row">
        <span>📍</span>
        <span>${contact.location}</span>
      </div>
    `;

    display.appendChild(card);
  });
}
