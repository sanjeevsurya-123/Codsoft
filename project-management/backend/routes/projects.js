import { Router } from 'express';
import { getDbConnection } from '../db.js';

const router = Router();

// GET all projects with aggregated task counts
router.get('/', async (req, res) => {
  try {
    const db = await getDbConnection();
    
    // Fetch projects
    const projects = await db.all('SELECT * FROM projects ORDER BY created_at DESC');
    
    // For each project, fetch task metrics
    const projectsWithMetrics = await Promise.all(projects.map(async (project) => {
      const stats = await db.get(
        `SELECT 
          COUNT(id) as total_tasks,
          SUM(CASE WHEN status = 'Done' THEN 1 ELSE 0 END) as completed_tasks
         FROM tasks WHERE project_id = ?`,
        [project.id]
      );
      
      return {
        ...project,
        total_tasks: stats.total_tasks || 0,
        completed_tasks: stats.completed_tasks || 0
      };
    }));

    res.json(projectsWithMetrics);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single project
router.get('/:id', async (req, res) => {
  try {
    const db = await getDbConnection();
    const project = await db.get('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const stats = await db.get(
      `SELECT 
        COUNT(id) as total_tasks,
        SUM(CASE WHEN status = 'Done' THEN 1 ELSE 0 END) as completed_tasks
       FROM tasks WHERE project_id = ?`,
      [project.id]
    );

    res.json({
      ...project,
      total_tasks: stats.total_tasks || 0,
      completed_tasks: stats.completed_tasks || 0
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create project
router.post('/', async (req, res) => {
  const { name, description, status, priority, start_date, end_date } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Project name is required' });
  }

  try {
    const db = await getDbConnection();
    const result = await db.run(
      `INSERT INTO projects (name, description, status, priority, start_date, end_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        name,
        description || '',
        status || 'Planning',
        priority || 'Medium',
        start_date || null,
        end_date || null
      ]
    );

    const newProject = await db.get('SELECT * FROM projects WHERE id = ?', [result.lastID]);
    
    // Log Activity
    await db.run(
      'INSERT INTO activity_logs (project_id, user_id, action, details) VALUES (?, ?, ?, ?)',
      [result.lastID, 1, 'created', `created project: ${name}`]
    );

    res.status(201).json({
      ...newProject,
      total_tasks: 0,
      completed_tasks: 0
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update project
router.put('/:id', async (req, res) => {
  const { name, description, status, priority, start_date, end_date } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Project name is required' });
  }

  try {
    const db = await getDbConnection();
    const projectExists = await db.get('SELECT id FROM projects WHERE id = ?', [req.params.id]);
    
    if (!projectExists) {
      return res.status(404).json({ error: 'Project not found' });
    }

    await db.run(
      `UPDATE projects 
       SET name = ?, description = ?, status = ?, priority = ?, start_date = ?, end_date = ?
       WHERE id = ?`,
      [name, description, status, priority, start_date, end_date, req.params.id]
    );

    const updatedProject = await db.get('SELECT * FROM projects WHERE id = ?', [req.params.id]);

    // Log Activity
    await db.run(
      'INSERT INTO activity_logs (project_id, user_id, action, details) VALUES (?, ?, ?, ?)',
      [req.params.id, 1, 'updated', `updated project details: ${name}`]
    );

    res.json(updatedProject);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE project
router.delete('/:id', async (req, res) => {
  try {
    const db = await getDbConnection();
    const project = await db.get('SELECT name FROM projects WHERE id = ?', [req.params.id]);
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    await db.run('DELETE FROM projects WHERE id = ?', [req.params.id]);
    // Note: Foreign keys ON DELETE CASCADE will handle cascade deletes for tasks, subtasks, logs etc.

    res.json({ message: `Project ${project.name} deleted successfully` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET activity logs for a project
router.get('/:id/logs', async (req, res) => {
  try {
    const db = await getDbConnection();
    const logs = await db.all(
      `SELECT al.*, u.name as user_name, u.avatar as user_avatar
       FROM activity_logs al
       LEFT JOIN users u ON al.user_id = u.id
       WHERE al.project_id = ?
       ORDER BY al.created_at DESC LIMIT 30`,
      [req.params.id]
    );
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
