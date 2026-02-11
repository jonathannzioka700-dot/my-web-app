// ========== DARK/LIGHT MODE TOGGLE ==========
const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDarkMode = document.body.classList.contains('dark-mode');
    themeToggle.textContent = isDarkMode ? '☀️' : '🌙';
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
  });

  // Apply saved theme on load
  if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-mode');
    themeToggle.textContent = '☀️';
  }
}

// ========== SHOW CURRENT TIME API ==========
const showTimeBtn = document.getElementById('showTime');
if (showTimeBtn) {
  const currentTime = document.getElementById('currentTime');
  showTimeBtn.addEventListener('click', async () => {
    try {
      const res = await fetch('/api/time');
      const data = await res.json();
      currentTime.textContent = `⏰ Current Time: ${data.time}`;
      showTimeBtn.textContent = 'Refresh Time';
    } catch (err) {
      currentTime.textContent = 'Error fetching time';
    }
  });
}

// ========== CONTACT FORM HANDLING ==========
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  const messageDiv = document.getElementById('message');

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const contactMessage = document.getElementById('contactMessage').value.trim();

    if (!name || !email || !contactMessage) {
      showMessage('All fields are required!', 'error');
      return;
    }

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message: contactMessage })
      });

      const data = await res.json();

      if (!res.ok) {
        showMessage(data.error || 'Failed to submit form', 'error');
        return;
      }

      showMessage('✅ Thank you for contacting us! We will get back to you soon.', 'success');
      contactForm.reset();
    } catch (err) {
      showMessage('An error occurred while submitting your message.', 'error');
    }
  });

  function showMessage(text, type) {
    messageDiv.textContent = text;
    messageDiv.className = 'show';
    messageDiv.style.backgroundColor = type === 'error' ? '#f8d7da' : '#d4edda';
    messageDiv.style.color = type === 'error' ? '#721c24' : '#155724';

    setTimeout(() => {
      messageDiv.classList.remove('show');
    }, 4000);
  }
}

// ========== TODO LIST MANAGEMENT ==========
const todoList = document.getElementById('todoList');
const todoInput = document.getElementById('todoInput');
const addTodoBtn = document.getElementById('addTodoBtn');

if (todoList && todoInput && addTodoBtn) {
  // Load todos on page load
  loadTodos();

  addTodoBtn.addEventListener('click', addTodo);
  todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTodo();
  });

  async function loadTodos() {
    try {
      const res = await fetch('/api/todos');
      const todos = await res.json();

      todoList.innerHTML = '';
      todos.forEach(todo => renderTodo(todo));
    } catch (err) {
      console.error('Error loading todos:', err);
    }
  }

  async function addTodo() {
    const title = todoInput.value.trim();

    if (!title) {
      alert('Please enter a todo item');
      return;
    }

    try {
      const res = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title })
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || 'Failed to add todo');
        return;
      }

      renderTodo(data.todo);
      todoInput.value = '';
      todoInput.focus();
    } catch (err) {
      console.error('Error adding todo:', err);
    }
  }

  function renderTodo(todo) {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    li.dataset.id = todo.id;

    const span = document.createElement('span');
    span.className = 'todo-text';
    span.textContent = todo.title;

    const buttonsDiv = document.createElement('div');
    buttonsDiv.className = 'todo-buttons';

    const toggleBtn = document.createElement('button');
    toggleBtn.textContent = todo.completed ? '↩️ Undo' : '✓ Done';
    toggleBtn.addEventListener('click', () => toggleTodo(todo));

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = '❌ Delete';
    deleteBtn.className = 'delete-btn';
    deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

    buttonsDiv.appendChild(toggleBtn);
    buttonsDiv.appendChild(deleteBtn);

    li.appendChild(span);
    li.appendChild(buttonsDiv);

    todoList.appendChild(li);
  }

  async function toggleTodo(todo) {
    try {
      const res = await fetch(`/api/todos/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !todo.completed })
      });

      if (res.ok) {
        loadTodos();
      }
    } catch (err) {
      console.error('Error updating todo:', err);
    }
  }

  async function deleteTodo(id) {
    try {
      const res = await fetch(`/api/todos/${id}`, { method: 'DELETE' });

      if (res.ok) {
        const li = document.querySelector(`[data-id="${id}"]`);
        li.style.animation = 'slideIn 0.3s reverse ease-out';
        setTimeout(() => li.remove(), 300);
      }
    } catch (err) {
      console.error('Error deleting todo:', err);
    }
  }
}

// ========== QUOTE GENERATOR ==========
const getQuoteBtn = document.getElementById('getQuoteBtn');
const quoteText = document.getElementById('quoteText');

if (getQuoteBtn && quoteText) {
  getQuoteBtn.addEventListener('click', async () => {
    try {
      getQuoteBtn.textContent = 'Loading...';
      getQuoteBtn.disabled = true;

      const res = await fetch('/api/quote');
      const quote = await res.json();

      quoteText.style.animation = 'none';
      setTimeout(() => {
        quoteText.textContent = `"${quote.text}" — ${quote.author}`;
        quoteText.style.animation = 'slideIn 0.4s ease-out';
      }, 10);

      getQuoteBtn.textContent = 'Get Another Quote';
      getQuoteBtn.disabled = false;
    } catch (err) {
      quoteText.textContent = 'Error loading quote';
      getQuoteBtn.textContent = 'Get Another Quote';
      getQuoteBtn.disabled = false;
    }
  });
}

// ========== TOAST NOTIFICATION SYSTEM ==========
function showToast(message, type = 'info', duration = 3000) {
  const container = document.getElementById('toastContainer') || createToastContainer();

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'slideInRight 0.3s reverse ease-out';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

function createToastContainer() {
  const container = document.createElement('div');
  container.id = 'toastContainer';
  container.className = 'toast-container';
  document.body.appendChild(container);
  return container;
}

// ========== MODAL UTILITIES ==========
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add('show');
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('show');
}

function setupModalClose(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;

  const closeBtn = modal.querySelector('.close-btn');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => closeModal(modalId));
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal(modalId);
  });
}

// ========== CALCULATOR ==========
const calculatorDisplay = document.getElementById('calculatorDisplay');
if (calculatorDisplay) {
  let lastOperand = '';
  let operator = '';
  let currentValue = '0';
  let shouldResetDisplay = false;

  const updateDisplay = () => {
    calculatorDisplay.textContent = currentValue;
  };

  const appendNumber = (num) => {
    if (shouldResetDisplay) {
      currentValue = String(num);
      shouldResetDisplay = false;
    } else {
      currentValue = currentValue === '0' ? String(num) : currentValue + num;
    }
    updateDisplay();
  };

  const appendDecimal = () => {
    if (!currentValue.includes('.')) {
      currentValue += '.';
    }
    updateDisplay();
  };

  const setOperator = (op) => {
    if (operator && !shouldResetDisplay) {
      calculate();
    }
    lastOperand = currentValue;
    operator = op;
    shouldResetDisplay = true;
  };

  const calculate = () => {
    if (!operator) return;

    const last = parseFloat(lastOperand);
    const current = parseFloat(currentValue);

    let result;
    switch (operator) {
      case '+': result = last + current; break;
      case '-': result = last - current; break;
      case '*': result = last * current; break;
      case '/': result = current !== 0 ? last / current : 0; break;
      default: return;
    }

    currentValue = result.toString();
    operator = '';
    shouldResetDisplay = true;
    updateDisplay();
  };

  const clearCalculator = () => {
    currentValue = '0';
    operator = '';
    lastOperand = '';
    shouldResetDisplay = false;
    updateDisplay();
  };

  // Calculator button handlers
  document.querySelectorAll('.calc-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const value = btn.getAttribute('data-value');

      if (value >= '0' && value <= '9') appendNumber(value);
      else if (value === '.') appendDecimal();
      else if (['+', '-', '*', '/'].includes(value)) setOperator(value);
      else if (value === '=') calculate();
      else if (value === 'C') clearCalculator();
    });
  });
}

// ========== TIMER/STOPWATCH ==========
const timerDisplay = document.getElementById('timerDisplay');
if (timerDisplay) {
  let timerInterval = null;
  let elapsedTime = 0;
  let isRunning = false;
  let isStopwatch = false;

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const updateDisplay = () => {
    timerDisplay.textContent = formatTime(elapsedTime);
  };

  const startTimer = () => {
    if (isRunning) return;

    isRunning = true;
    timerInterval = setInterval(() => {
      elapsedTime++;
      updateDisplay();
    }, 1000);
  };

  const pauseTimer = () => {
    isRunning = false;
    clearInterval(timerInterval);
  };

  const resetTimer = () => {
    pauseTimer();
    elapsedTime = 0;
    updateDisplay();
  };

  const setTimerDuration = () => {
    if (isRunning) return showToast('Stop timer first', 'info');

    const hours = parseInt(document.getElementById('timerHours')?.value || 0);
    const mins = parseInt(document.getElementById('timerMinutes')?.value || 0);
    const secs = parseInt(document.getElementById('timerSeconds')?.value || 0);

    elapsedTime = hours * 3600 + mins * 60 + secs;
    if (elapsedTime < 0) elapsedTime = 0;
    updateDisplay();
  };

  // Timer button handlers
  const startBtn = document.getElementById('timerStart');
  const pauseBtn = document.getElementById('timerPause');
  const resetBtn = document.getElementById('timerReset');
  const setBtn = document.getElementById('timerSet');

  if (startBtn) startBtn.addEventListener('click', startTimer);
  if (pauseBtn) pauseBtn.addEventListener('click', pauseTimer);
  if (resetBtn) resetBtn.addEventListener('click', resetTimer);
  if (setBtn) setBtn.addEventListener('click', setTimerDuration);

  updateDisplay();
}

// ========== NOTES MANAGEMENT ==========
const notesList = document.getElementById('notesList');
if (notesList) {
  const notesTitleInput = document.getElementById('notesTitle');
  const notesContentInput = document.getElementById('notesContent');
  const addNoteBtn = document.getElementById('addNoteBtn');

  loadNotes();

  if (addNoteBtn) {
    addNoteBtn.addEventListener('click', addNote);
  }

  async function loadNotes() {
    try {
      const res = await fetch('/api/notes');
      const notes = await res.json();

      notesList.innerHTML = '';
      notes.forEach(note => renderNote(note));
    } catch (err) {
      console.error('Error loading notes:', err);
    }
  }

  async function addNote() {
    const title = notesTitleInput?.value.trim();
    const content = notesContentInput?.value.trim();

    if (!title || !content) {
      showToast('Title and content are required', 'error');
      return;
    }

    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content })
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || 'Failed to add note', 'error');
        return;
      }

      renderNote(data.note);
      if (notesTitleInput) notesTitleInput.value = '';
      if (notesContentInput) notesContentInput.value = '';
      showToast('✅ Note added successfully!', 'success');
    } catch (err) {
      showToast('Error adding note', 'error');
    }
  }

  function renderNote(note) {
    const noteDiv = document.createElement('div');
    noteDiv.className = 'note-card';
    noteDiv.dataset.id = note.id;

    noteDiv.innerHTML = `
      <div class="note-title">${escapeHtml(note.title)}</div>
      <div class="note-timestamp">Updated: ${note.updated || note.timestamp}</div>
      <div class="note-content">${escapeHtml(note.content)}</div>
      <div class="note-actions">
        <button class="edit-note-btn" data-id="${note.id}">✏️ Edit</button>
        <button class="delete-note-btn" data-id="${note.id}">🗑️ Delete</button>
      </div>
    `;

    const editBtn = noteDiv.querySelector('.edit-note-btn');
    const deleteBtn = noteDiv.querySelector('.delete-note-btn');

    if (editBtn) {
      editBtn.addEventListener('click', () => editNote(note));
    }

    if (deleteBtn) {
      deleteBtn.addEventListener('click', () => deleteNote(note.id));
    }

    notesList.appendChild(noteDiv);
  }

  async function editNote(note) {
    const newContent = prompt('Edit note content:', note.content);
    if (newContent === null) return;

    try {
      const res = await fetch(`/api/notes/${note.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: note.title, content: newContent })
      });

      if (res.ok) {
        loadNotes();
        showToast('✅ Note updated!', 'success');
      }
    } catch (err) {
      showToast('Error updating note', 'error');
    }
  }

  async function deleteNote(id) {
    if (!confirm('Delete this note?')) return;

    try {
      const res = await fetch(`/api/notes/${id}`, { method: 'DELETE' });

      if (res.ok) {
        const noteDiv = notesList.querySelector(`[data-id="${id}"]`);
        noteDiv.style.animation = 'slideIn 0.3s reverse ease-out';
        setTimeout(() => noteDiv.remove(), 300);
        showToast('✅ Note deleted!', 'success');
      }
    } catch (err) {
      showToast('Error deleting note', 'error');
    }
  }
}

// ========== SEARCH FUNCTIONALITY ==========
const searchInput = document.getElementById('searchInput');
const searchType = document.getElementById('searchType');
const searchResults = document.getElementById('searchResults');

if (searchInput && searchResults) {
  const performSearch = async () => {
    const query = searchInput.value.trim();
    const type = searchType?.value || '';

    if (!query) {
      searchResults.innerHTML = '';
      return;
    }

    try {
      const url = new URL('/api/search', window.location.origin);
      url.searchParams.append('q', query);
      if (type) url.searchParams.append('type', type);

      const res = await fetch(url);
      const results = await res.json();

      displaySearchResults(results);
    } catch (err) {
      searchResults.innerHTML = '<p>Error performing search</p>';
    }
  };

  const displaySearchResults = (results) => {
    if (results.length === 0) {
      searchResults.innerHTML = '<p>No results found</p>';
      return;
    }

    searchResults.innerHTML = '<h3>Search Results:</h3>';
    results.forEach(result => {
      const resultDiv = document.createElement('div');
      resultDiv.className = 'card';
      resultDiv.innerHTML = `
        <div class="card-header">
          <h4>${escapeHtml(result.title || result.name || 'Untitled')}</h4>
          <small>[${result.type}]</small>
        </div>
        <div class="card-body">
          ${result.content ? `<p>${escapeHtml(result.content.substring(0, 100))}...</p>` : ''}
          ${result.message ? `<p>${escapeHtml(result.message.substring(0, 100))}...</p>` : ''}
          ${result.email ? `<p>Email: ${escapeHtml(result.email)}</p>` : ''}
        </div>
      `;
      searchResults.appendChild(resultDiv);
    });
  };

  searchInput.addEventListener('input', performSearch);
  if (searchType) searchType.addEventListener('change', performSearch);
}

// ========== STATISTICS DASHBOARD ==========
const statsContainer = document.getElementById('statsContainer');
if (statsContainer) {
  const loadStats = async () => {
    try {
      const res = await fetch('/api/stats');
      const stats = await res.json();

      let html = '<div class="stats-grid">';
      html += `<div class="stat-card"><div class="stat-label">Total Todos</div><div class="stat-value">${stats.todos.total}</div></div>`;
      html += `<div class="stat-card"><div class="stat-label">Completed</div><div class="stat-value">${stats.todos.completed}</div></div>`;
      html += `<div class="stat-card"><div class="stat-label">Pending</div><div class="stat-value">${stats.todos.pending}</div></div>`;
      html += `<div class="stat-card"><div class="stat-label">Completion Rate</div><div class="stat-value">${stats.todos.completionRate}%</div></div>`;
      html += `<div class="stat-card"><div class="stat-label">Total Notes</div><div class="stat-value">${stats.notes.total}</div></div>`;
      html += `<div class="stat-card"><div class="stat-label">Total Contacts</div><div class="stat-value">${stats.contacts.total}</div></div>`;
      html += '</div>';

      statsContainer.innerHTML = html;
    } catch (err) {
      console.error('Error loading stats:', err);
    }
  };

  loadStats();

  // Refresh stats when todos or notes change
  const observer = new MutationObserver(loadStats);
  observer.observe(document.getElementById('todoList') || document.body, {
    childList: true,
    subtree: true
  });
}

// ========== UTILITY FUNCTION ==========
function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return text.replace(/[&<>"']/g, m => map[m]);
}
