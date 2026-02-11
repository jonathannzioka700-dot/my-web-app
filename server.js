const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const port = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Data file paths
const contactsFile = path.join(__dirname, 'data', 'contacts.json');
const todosFile = path.join(__dirname, 'data', 'todos.json');
const notesFile = path.join(__dirname, 'data', 'notes.json');

// Ensure data directory exists
if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'));
}

// Initialize data files
const initDataFile = (filePath, defaultData) => {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2));
  }
};

initDataFile(contactsFile, []);
initDataFile(todosFile, []);
initDataFile(notesFile, []);

// Helper functions
const readData = (filePath) => {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return [];
  }
};

const writeData = (filePath, data) => {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

// ========== API ROUTES ==========

// Get current time
app.get('/api/time', (req, res) => {
  res.json({ time: new Date().toLocaleString() });
});

// Contact form - POST
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  const contacts = readData(contactsFile);
  const newContact = {
    id: Date.now(),
    name,
    email,
    message,
    timestamp: new Date().toLocaleString()
  };

  contacts.push(newContact);
  writeData(contactsFile, contacts);

  res.json({ success: true, message: 'Contact submitted successfully!', contact: newContact });
});

// Get all contacts (optional - for admin viewing)
app.get('/api/contact', (req, res) => {
  const contacts = readData(contactsFile);
  res.json(contacts);
});

// Todo routes
app.get('/api/todos', (req, res) => {
  const todos = readData(todosFile);
  res.json(todos);
});

app.post('/api/todos', (req, res) => {
  const { title } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  const todos = readData(todosFile);
  const newTodo = {
    id: Date.now(),
    title,
    completed: false,
    timestamp: new Date().toLocaleString()
  };

  todos.push(newTodo);
  writeData(todosFile, todos);

  res.json({ success: true, todo: newTodo });
});

app.put('/api/todos/:id', (req, res) => {
  const { id } = req.params;
  const { completed, title } = req.body;

  const todos = readData(todosFile);
  const todo = todos.find(t => t.id === parseInt(id));

  if (!todo) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  if (completed !== undefined) todo.completed = completed;
  if (title !== undefined) todo.title = title;

  writeData(todosFile, todos);
  res.json({ success: true, todo });
});

app.delete('/api/todos/:id', (req, res) => {
  const { id } = req.params;

  let todos = readData(todosFile);
  const initialLength = todos.length;

  todos = todos.filter(t => t.id !== parseInt(id));

  if (todos.length === initialLength) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  writeData(todosFile, todos);
  res.json({ success: true, message: 'Todo deleted' });
});

// Random quote API
app.get('/api/quote', (req, res) => {
  const quotes = [
    { text: 'The only way to do great work is to love what you do.', author: 'Steve Jobs' },
    { text: 'Innovation distinguishes between a leader and a follower.', author: 'Steve Jobs' },
    { text: 'Life is what happens when you are busy making other plans.', author: 'John Lennon' },
    { text: 'The future belongs to those who believe in the beauty of their dreams.', author: 'Eleanor Roosevelt' },
    { text: 'It is during our darkest moments that we must focus to see the light.', author: 'Aristotle' },
    { text: 'The way to get started is to quit talking and begin doing.', author: 'Walt Disney' },
    { text: 'Don\'t watch the clock; do what it does. Keep going.', author: 'Sam Levenson' }
  ];

  const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
  res.json(randomQuote);
});

// ========== NOTES ROUTES ==========
app.get('/api/notes', (req, res) => {
  const notes = readData(notesFile);
  res.json(notes);
});

app.post('/api/notes', (req, res) => {
  const { title, content } = req.body;

  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required' });
  }

  const notes = readData(notesFile);
  const newNote = {
    id: Date.now(),
    title,
    content,
    timestamp: new Date().toLocaleString(),
    updated: new Date().toLocaleString()
  };

  notes.push(newNote);
  writeData(notesFile, notes);

  res.json({ success: true, note: newNote });
});

app.put('/api/notes/:id', (req, res) => {
  const { id } = req.params;
  const { title, content } = req.body;

  const notes = readData(notesFile);
  const note = notes.find(n => n.id === parseInt(id));

  if (!note) {
    return res.status(404).json({ error: 'Note not found' });
  }

  if (title !== undefined) note.title = title;
  if (content !== undefined) note.content = content;
  note.updated = new Date().toLocaleString();

  writeData(notesFile, notes);
  res.json({ success: true, note });
});

app.delete('/api/notes/:id', (req, res) => {
  const { id } = req.params;

  let notes = readData(notesFile);
  const initialLength = notes.length;

  notes = notes.filter(n => n.id !== parseInt(id));

  if (notes.length === initialLength) {
    return res.status(404).json({ error: 'Note not found' });
  }

  writeData(notesFile, notes);
  res.json({ success: true, message: 'Note deleted' });
});

// ========== STATISTICS & SEARCH ROUTES ==========
app.get('/api/stats', (req, res) => {
  const todos = readData(todosFile);
  const notes = readData(notesFile);
  const contacts = readData(contactsFile);

  const completedTodos = todos.filter(t => t.completed).length;
  const pendingTodos = todos.filter(t => !t.completed).length;

  res.json({
    todos: {
      total: todos.length,
      completed: completedTodos,
      pending: pendingTodos,
      completionRate: todos.length > 0 ? Math.round((completedTodos / todos.length) * 100) : 0
    },
    notes: {
      total: notes.length
    },
    contacts: {
      total: contacts.length
    }
  });
});

app.get('/api/search', (req, res) => {
  const { q, type } = req.query;

  if (!q) {
    return res.status(400).json({ error: 'Search query required' });
  }

  const query = q.toLowerCase();
  let results = [];

  if (type === 'todos' || !type) {
    const todos = readData(todosFile);
    results.push(...todos.filter(t => t.title.toLowerCase().includes(query)).map(t => ({ ...t, type: 'todo' })));
  }

  if (type === 'notes' || !type) {
    const notes = readData(notesFile);
    results.push(...notes.filter(n => n.title.toLowerCase().includes(query) || n.content.toLowerCase().includes(query)).map(n => ({ ...n, type: 'note' })));
  }

  if (type === 'contacts' || !type) {
    const contacts = readData(contactsFile);
    results.push(...contacts.filter(c => c.name.toLowerCase().includes(query) || c.email.toLowerCase().includes(query)).map(c => ({ ...c, type: 'contact' })));
  }

  res.json(results);
});

// Catch-all for undefined routes
app.use((req, res) => {
  res.status(404).json({ error: 'Page not found' });
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
