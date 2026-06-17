import { Router } from 'express';
import { getDbConnection } from '../db.js';

const router = Router();

// GET all users with workload stats
router.get('/', async (req, res) => {
  try {
    const db = await getDbConnection();
    
    // Fetch all users
    const users = await db.all('SELECT * FROM users ORDER BY name ASC');
    
    // Fetch workload metrics for each user
    const usersWithWorkload = await Promise.all(users.map(async (user) => {
      const workload = await db.get(
        `SELECT 
          COUNT(id) as total_tasks,
          SUM(CASE WHEN status != 'Done' THEN 1 ELSE 0 END) as active_tasks,
          SUM(CASE WHEN status = 'Done' THEN 1 ELSE 0 END) as completed_tasks
         FROM tasks WHERE assignee_id = ?`,
        [user.id]
      );
      
      return {
        ...user,
        total_tasks: workload.total_tasks || 0,
        active_tasks: workload.active_tasks || 0,
        completed_tasks: workload.completed_tasks || 0
      };
    }));

    res.json(usersWithWorkload);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single user workload details
router.get('/:id', async (req, res) => {
  try {
    const db = await getDbConnection();
    const user = await db.get('SELECT * FROM users WHERE id = ?', [req.params.id]);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const tasks = await db.all(
      `SELECT t.*, p.name as project_name 
       FROM tasks t
       LEFT JOIN projects p ON t.project_id = p.id
       WHERE t.assignee_id = ?
       ORDER BY t.due_date ASC`,
      [user.id]
    );

    res.json({
      ...user,
      tasks
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
