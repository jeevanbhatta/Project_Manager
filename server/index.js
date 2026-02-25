import express from 'express';
import cors from 'cors';
import db from './database.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Serve static files in production
app.use(express.static(path.join(__dirname, '..', 'dist')));

// ─── TASKS CRUD ────────────────────────────────────────────────────────────────

// Get all tasks with optional filters
app.get('/api/tasks', (req, res) => {
  try {
    const { status, priority, from, to, search, category } = req.query;
    let query = 'SELECT * FROM tasks WHERE 1=1';
    const params = [];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }
    if (priority) {
      query += ' AND priority = ?';
      params.push(priority);
    }
    if (from) {
      query += ' AND due_date >= ?';
      params.push(from);
    }
    if (to) {
      query += ' AND due_date <= ?';
      params.push(to);
    }
    if (search) {
      query += ' AND (title LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }

    query += ` ORDER BY due_date ASC, CASE priority
      WHEN 'urgent' THEN 0
      WHEN 'high' THEN 1
      WHEN 'medium' THEN 2
      WHEN 'low' THEN 3
    END`;

    const tasks = db.all(query, params);
    res.json(tasks);
  } catch (error) {
    console.error('GET /api/tasks error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get a single task
app.get('/api/tasks/:id', (req, res) => {
  try {
    const task = db.get('SELECT * FROM tasks WHERE id = ?', [Number(req.params.id)]);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a new task
app.post('/api/tasks', (req, res) => {
  try {
    const { title, description, status, priority, due_date, category, time_estimate } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });

    const result = db.run(
      `INSERT INTO tasks (title, description, status, priority, due_date, category, time_estimate)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        description || '',
        status || 'todo',
        priority || 'medium',
        due_date || null,
        category || '',
        time_estimate || 0,
      ]
    );

    const task = db.get('SELECT * FROM tasks WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json(task);
  } catch (error) {
    console.error('POST /api/tasks error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update a task
app.put('/api/tasks/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = db.get('SELECT * FROM tasks WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Task not found' });

    const { title, description, status, priority, due_date, category, time_estimate } = req.body;

    // If task is being marked as done, set completed_at
    let completed_at = existing.completed_at;
    let resolvedDueDate = due_date !== undefined ? due_date : existing.due_date;

    if (status === 'done' && existing.status !== 'done') {
      completed_at = new Date().toISOString();

      // If completed on a different date than planned, move due_date
      // to the actual completion date so stats reflect when work was done
      const todayStr = new Date().toISOString().split('T')[0];
      if (resolvedDueDate && resolvedDueDate !== todayStr) {
        resolvedDueDate = todayStr;
      } else if (!resolvedDueDate) {
        resolvedDueDate = todayStr;
      }
    } else if (status && status !== 'done') {
      completed_at = null;
    }

    db.run(
      `UPDATE tasks
       SET title = ?, description = ?, status = ?, priority = ?, due_date = ?,
           category = ?, time_estimate = ?, updated_at = datetime('now'), completed_at = ?
       WHERE id = ?`,
      [
        title ?? existing.title,
        description ?? existing.description,
        status ?? existing.status,
        priority ?? existing.priority,
        resolvedDueDate,
        category ?? existing.category,
        time_estimate !== undefined ? time_estimate : existing.time_estimate,
        completed_at,
        id,
      ]
    );

    const task = db.get('SELECT * FROM tasks WHERE id = ?', [id]);
    res.json(task);
  } catch (error) {
    console.error('PUT /api/tasks error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete a task
app.delete('/api/tasks/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = db.get('SELECT * FROM tasks WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Task not found' });

    db.run('DELETE FROM tasks WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── STATS / DASHBOARD ────────────────────────────────────────────────────────

app.get('/api/stats', (req, res) => {
  try {
    const { year } = req.query;
    const targetYear = year || String(new Date().getFullYear());

    const total = db.get('SELECT COUNT(*) as count FROM tasks')?.count || 0;
    const completed = db.get("SELECT COUNT(*) as count FROM tasks WHERE status = 'done'")?.count || 0;
    const inProgress = db.get("SELECT COUNT(*) as count FROM tasks WHERE status = 'in_progress'")?.count || 0;
    const todo = db.get("SELECT COUNT(*) as count FROM tasks WHERE status = 'todo'")?.count || 0;

    // Time estimates
    const totalEstimate = db.get('SELECT COALESCE(SUM(time_estimate), 0) as total FROM tasks')?.total || 0;
    const completedEstimate = db.get("SELECT COALESCE(SUM(time_estimate), 0) as total FROM tasks WHERE status = 'done'")?.total || 0;
    const remainingEstimate = db.get("SELECT COALESCE(SUM(time_estimate), 0) as total FROM tasks WHERE status != 'done'")?.total || 0;

    const overdue = db.get(`
      SELECT COUNT(*) as count FROM tasks
      WHERE due_date < date('now') AND status != 'done'
    `)?.count || 0;

    const todayCount = db.get(`
      SELECT COUNT(*) as count FROM tasks
      WHERE due_date = date('now')
    `)?.count || 0;

    const thisWeek = db.get(`
      SELECT COUNT(*) as count FROM tasks
      WHERE due_date >= date('now', 'weekday 0', '-6 days')
        AND due_date <= date('now', 'weekday 0')
    `)?.count || 0;

    // Monthly completion data
    const monthlyData = db.all(`
      SELECT
        strftime('%m', completed_at) as month,
        COUNT(*) as completed
      FROM tasks
      WHERE status = 'done'
        AND strftime('%Y', completed_at) = ?
      GROUP BY strftime('%m', completed_at)
      ORDER BY month
    `, [String(targetYear)]);

    // Monthly created data
    const monthlyCreated = db.all(`
      SELECT
        strftime('%m', created_at) as month,
        COUNT(*) as created
      FROM tasks
      WHERE strftime('%Y', created_at) = ?
      GROUP BY strftime('%m', created_at)
      ORDER BY month
    `, [String(targetYear)]);

    // Priority distribution
    const priorityDist = db.all(`
      SELECT priority, COUNT(*) as count
      FROM tasks
      GROUP BY priority
    `);

    // Category distribution
    const categoryDist = db.all(`
      SELECT category, COUNT(*) as count
      FROM tasks
      WHERE category != ''
      GROUP BY category
      ORDER BY count DESC
    `);

    // Build monthly array
    const months = Array.from({ length: 12 }, (_, i) => {
      const monthNum = String(i + 1).padStart(2, '0');
      const completedData = monthlyData.find(m => m.month === monthNum);
      const createdData = monthlyCreated.find(m => m.month === monthNum);
      return {
        month: monthNum,
        completed: completedData ? completedData.completed : 0,
        created: createdData ? createdData.created : 0,
      };
    });

    res.json({
      total,
      completed,
      inProgress,
      todo,
      overdue,
      todayCount,
      thisWeek,
      totalEstimate,
      completedEstimate,
      remainingEstimate,
      monthlyData: months,
      priorityDist,
      categoryDist,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
    });
  } catch (error) {
    console.error('GET /api/stats error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get unique categories
app.get('/api/categories', (req, res) => {
  try {
    const categories = db.all(`
      SELECT DISTINCT category FROM tasks WHERE category != '' ORDER BY category
    `);
    res.json(categories.map(c => c.category));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`✨ Server running at http://localhost:${PORT}`);
});
