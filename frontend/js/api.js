const API_BASE_URL = 'http://localhost:3000/api';
const SESSION_KEY = 'kgpCampusMateSession';

// Session management
export function getSession() {
  const data = localStorage.getItem(SESSION_KEY);
  return data ? JSON.parse(data) : null;
}

export function setSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function removeSession() {
  localStorage.removeItem(SESSION_KEY);
}

// Redirect helpers
export function checkAuth(requiredRoles = []) {
  const session = getSession();
  if (!session) {
    window.location.href = 'login.html';
    return null;
  }
  if (requiredRoles.length > 0 && !requiredRoles.includes(session.role)) {
    window.location.href = 'dashboard.html';
    return null;
  }
  return session;
}

// Common request function
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const config = {
    ...options,
    headers
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `HTTP error! Status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error(`API Request failed on ${endpoint}:`, error);
    throw error;
  }
}

export const api = {
  // Authentication
  auth: {
    login: async (username, password) => {
      const result = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
      setSession(result.user);
      return result.user;
    },
    register: async (name, username, email, password, role) => {
      return await request('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, username, email, password, role })
      });
    },
    logout: () => {
      removeSession();
      window.location.href = 'login.html';
    }
  },

  // Tasks
  tasks: {
    getAll: async () => {
      const session = getSession() || {};
      return await request(`/tasks?username=${encodeURIComponent(session.username || '')}&role=${encodeURIComponent(session.role || '')}`);
    },
    create: async (text, visibility) => {
      const session = getSession() || {};
      return await request('/tasks', {
        method: 'POST',
        body: JSON.stringify({
          text,
          visibility,
          owner: session.username
        })
      });
    },
    update: async (id, status, text, visibility) => {
      const session = getSession() || {};
      return await request(`/tasks/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          status,
          text,
          visibility,
          requester: session.username,
          role: session.role
        })
      });
    },
    delete: async (id) => {
      const session = getSession() || {};
      return await request(`/tasks/${id}`, {
        method: 'DELETE',
        body: JSON.stringify({
          requester: session.username,
          role: session.role
        })
      });
    }
  },

  // Events
  events: {
    getAll: async () => {
      return await request('/events');
    },
    create: async (eventData) => {
      const session = getSession() || {};
      return await request('/events', {
        method: 'POST',
        body: JSON.stringify({
          ...eventData,
          owner: session.username,
          role: session.role
        })
      });
    },
    delete: async (id) => {
      const session = getSession() || {};
      return await request(`/events/${id}`, {
        method: 'DELETE',
        body: JSON.stringify({
          role: session.role
        })
      });
    }
  },

  // Complaints
  complaints: {
    getAll: async () => {
      return await request('/complaints');
    },
    create: async (complaintData) => {
      const session = getSession() || {};
      return await request('/complaints', {
        method: 'POST',
        body: JSON.stringify({
          ...complaintData,
          owner: session.username
        })
      });
    },
    react: async (id) => {
      const session = getSession() || {};
      return await request(`/complaints/${id}/react`, {
        method: 'POST',
        body: JSON.stringify({
          username: session.username
        })
      });
    },
    updateStatus: async (id, status) => {
      const session = getSession() || {};
      return await request(`/complaints/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({
          status,
          role: session.role
        })
      });
    }
  },

  // Permissions
  permissions: {
    getAll: async () => {
      return await request('/permissions');
    },
    create: async (permissionData) => {
      const session = getSession() || {};
      return await request('/permissions', {
        method: 'POST',
        body: JSON.stringify({
          ...permissionData,
          owner: session.username,
          role: session.role
        })
      });
    }
  },

  // Feedback
  feedback: {
    getAll: async () => {
      return await request('/feedback');
    },
    create: async (feedbackData) => {
      const session = getSession() || {};
      return await request('/feedback', {
        method: 'POST',
        body: JSON.stringify({
          ...feedbackData,
          owner: session.username
        })
      });
    }
  },

  // Timetable
  timetable: {
    get: async () => {
      const session = getSession() || {};
      return await request(`/timetable?username=${encodeURIComponent(session.username || '')}`);
    },
    create: async (day, subject, time, classroom) => {
      const session = getSession() || {};
      return await request('/timetable', {
        method: 'POST',
        body: JSON.stringify({
          day,
          subject,
          time,
          classroom,
          owner: session.username
        })
      });
    },
    delete: async (id) => {
      const session = getSession() || {};
      return await request(`/timetable/${id}`, {
        method: 'DELETE',
        body: JSON.stringify({
          username: session.username
        })
      });
    }
  },

  // Mess Menu
  mess: {
    get: async (hallName) => {
      return await request(`/mess?hallName=${encodeURIComponent(hallName)}`);
    },
    update: async (hallName, day, breakfast, lunch, snacks, dinner) => {
      const session = getSession() || {};
      return await request('/mess/update', {
        method: 'PUT',
        body: JSON.stringify({
          hallName,
          day,
          breakfast,
          lunch,
          snacks,
          dinner,
          username: session.username
        })
      });
    }
  }
};
