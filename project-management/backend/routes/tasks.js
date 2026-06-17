import { Router } from 'express';
import { getDbConnection } from '../db.js';

const router = Router();

// GET all tasks (optional filter by project_id, assignee_id)
router.get('/', async (req, res) => {
  const { project_id, assignee_id } = req.query;
  try {
    const db = await getDbConnection();
    
    let query = `
      SELECT t.*, u.name as assignee_name, u.avatar as assignee_avatar, p.name as project_name 
      FROM tasks t
      LEFT JOIN users u ON t.assignee_id = u.id
      LEFT JOIN projects p ON t.project_id = p.id
    `;
    const params = [];
    
    if (project_id && assignee_id) {
      query += ` WHERE t.project_id = ? AND t.assignee_id = ?`;
      params.push(project_id, assignee_id);
    } else if (project_id) {
      query += ` WHERE t.project_id = ?`;
      params.push(project_id);
    } else if (assignee_id) {
      query += ` WHERE t.assignee_id = ?`;
      params.push(assignee_id);
    }
    
    query += ` ORDER BY t.due_date ASC`;

    const tasks = await db.all(query, params);

    // Get subtask counts for each task
    const tasksWithSubtasks = await Promise.all(tasks.map(async (task) => {
      const subtaskStats = await db.get(
        `SELECT 
          COUNT(id) as total,
          SUM(CASE WHEN is_completed = 1 THEN 1 ELSE 0 END) as completed
         FROM subtasks WHERE task_id = ?`,
        [task.id]
      );
      return {
        ...task,
        subtask_total: subtaskStats.total || 0,
        subtask_completed: subtaskStats.completed || 0
      };
    }));

    res.json(tasksWithSubtasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single task details (with subtasks and comments)
router.get('/:id', async (req, res) => {
  try {
    const db = await getDbConnection();
    const task = await db.get(
      `SELECT t.*, u.name as assignee_name, u.avatar as assignee_avatar, p.name as project_name 
       FROM tasks t
       LEFT JOIN users u ON t.assignee_id = u.id
       LEFT JOIN projects p ON t.project_id = p.id
       WHERE t.id = ?`,
      [req.params.id]
    );

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Fetch subtasks
    const subtasks = await db.all('SELECT * FROM subtasks WHERE task_id = ?', [task.id]);

    // Fetch comments with user details
    const comments = await db.all(
      `SELECT c.*, u.name as user_name, u.avatar as user_avatar, u.role as user_role
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.task_id = ?
       ORDER BY c.created_at ASC`,
      [task.id]
    );

    res.json({
      ...task,
      subtasks,
      comments
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create task
router.post('/', async (req, res) => {
  const { project_id, assignee_id, title, description, status, priority, due_date } = req.body;
  if (!project_id || !title) {
    return res.status(400).json({ error: 'Project ID and title are required' });
  }

  try {
    const db = await getDbConnection();
    
    // Check if project exists
    const project = await db.get('SELECT name FROM projects WHERE id = ?', [project_id]);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const result = await db.run(
      `INSERT INTO tasks (project_id, assignee_id, title, description, status, priority, due_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        project_id,
        assignee_id || null,
        title,
        description || '',
        status || 'To Do',
        priority || 'Medium',
        due_date || null
      ]
    );

    const newTask = await db.get('SELECT * FROM tasks WHERE id = ?', [result.lastID]);

    // Log Activity
    await db.run(
      'INSERT INTO activity_logs (project_id, user_id, action, details) VALUES (?, ?, ?, ?)',
      [project_id, 1, 'created', `added task: "${title}"`]
    );

    res.status(201).json(newTask);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update task
router.put('/:id', async (req, res) => {
  const { assignee_id, title, description, status, priority, due_date } = req.body;
  
  try {
    const db = await getDbConnection();
    const currentTask = await db.get('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    
    if (!currentTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    await db.run(
      `UPDATE tasks 
       SET assignee_id = ?, title = ?, description = ?, status = ?, priority = ?, due_date = ?
       WHERE id = ?`,
      [
        assignee_id !== undefined ? assignee_id : currentTask.assignee_id,
        title || currentTask.title,
        description !== undefined ? description : currentTask.description,
        status || currentTask.status,
        priority || currentTask.priority,
        due_date !== undefined ? due_date : currentTask.due_date,
        req.params.id
      ]
    );

    const updatedTask = await db.get('SELECT * FROM tasks WHERE id = ?', [req.params.id]);

    // Log activity if status changed or task was completed
    if (status && status !== currentTask.status) {
      const action = status === 'Done' ? 'completed' : 'updated';
      await db.run(
        'INSERT INTO activity_logs (project_id, user_id, action, details) VALUES (?, ?, ?, ?)',
        [
          currentTask.project_id, 
          1, 
          action, 
          status === 'Done' 
            ? `completed task: "${updatedTask.title}"` 
            : `moved task "${updatedTask.title}" to ${status}`
        ]
      );
    }

    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE task
router.delete('/:id', async (req, res) => {
  try {
    const db = await getDbConnection();
    const task = await db.get('SELECT project_id, title FROM tasks WHERE id = ?', [req.params.id]);
    
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    await db.run('DELETE FROM tasks WHERE id = ?', [req.params.id]);

    // Log Activity
    await db.run(
      'INSERT INTO activity_logs (project_id, user_id, action, details) VALUES (?, ?, ?, ?)',
      [task.project_id, 1, 'deleted', `deleted task: "${task.title}"`]
    );

    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// SUBTASKS endpoints

// POST add subtask
router.post('/:id/subtasks', async (req, res) => {
  const { title } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'Subtask title is required' });
  }

  try {
    const db = await getDbConnection();
    const task = await db.get('SELECT id FROM tasks WHERE id = ?', [req.params.id]);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const result = await db.run(
      'INSERT INTO subtasks (task_id, title, is_completed) VALUES (?, ?, 0)',
      [req.params.id, title]
    );

    const newSubtask = await db.get('SELECT * FROM subtasks WHERE id = ?', [result.lastID]);
    res.status(201).json(newSubtask);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT toggle subtask
router.put('/subtasks/:subtaskId', async (req, res) => {
  const { is_completed } = req.body;
  if (is_completed === undefined) {
    return res.status(400).json({ error: 'is_completed state is required' });
  }

  try {
    const db = await getDbConnection();
    const subtask = await db.get('SELECT * FROM subtasks WHERE id = ?', [req.params.subtaskId]);
    if (!subtask) {
      return res.status(404).json({ error: 'Subtask not found' });
    }

    await db.run(
      'UPDATE subtasks SET is_completed = ? WHERE id = ?',
      [is_completed ? 1 : 0, req.params.subtaskId]
    );

    const updated = await db.get('SELECT * FROM subtasks WHERE id = ?', [req.params.subtaskId]);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE subtask
router.delete('/subtasks/:subtaskId', async (req, res) => {
  try {
    const db = await getDbConnection();
    const subtask = await db.get('SELECT id FROM subtasks WHERE id = ?', [req.params.subtaskId]);
    if (!subtask) {
      return res.status(404).json({ error: 'Subtask not found' });
    }

    await db.run('DELETE FROM subtasks WHERE id = ?', [req.params.subtaskId]);
    res.json({ message: 'Subtask deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// COMMENTS endpoints

// POST add comment
router.post('/:id/comments', async (req, res) => {
  const { user_id, text } = req.body;
  if (!user_id || !text) {
    return res.status(400).json({ error: 'User ID and comment text are required' });
  }

  try {
    const db = await getDbConnection();
    const task = await db.get('SELECT project_id, title FROM tasks WHERE id = ?', [req.params.id]);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const result = await db.run(
      'INSERT INTO comments (task_id, user_id, text) VALUES (?, ?, ?)',
      [req.params.id, user_id, text]
    );

    const newComment = await db.get(
      `SELECT c.*, u.name as user_name, u.avatar as user_avatar, u.role as user_role
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.id = ?`,
      [result.lastID]
    );

    // Log Activity
    await db.run(
      'INSERT INTO activity_logs (project_id, user_id, action, details) VALUES (?, ?, ?, ?)',
      [task.project_id, user_id, 'commented', `commented on task "${task.title}": "${text.substring(0, 40)}${text.length > 40 ? '...' : ''}"`]
    );

    res.status(201).json(newComment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE comment
router.delete('/comments/:commentId', async (req, res) => {
  try {
    const db = await getDbConnection();
    const comment = await db.get('SELECT id FROM comments WHERE id = ?', [req.params.commentId]);
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    await db.run('DELETE FROM comments WHERE id = ?', [req.params.commentId]);
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
