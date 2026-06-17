import { Router } from 'express';
import { getDbConnection } from '../db.js';

const router = Router();

// GET aggregated dashboard statistics
router.get('/stats', async (req, res) => {
  try {
    const db = await getDbConnection();
    
    // 1. Projects Statistics
    const projectStats = await db.get(`
      SELECT 
        COUNT(id) as total,
        SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN status = 'Planning' THEN 1 ELSE 0 END) as planning,
        SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN status = 'On Hold' THEN 1 ELSE 0 END) as on_hold
      FROM projects
    `);

    // 2. Tasks Statistics
    const taskStats = await db.get(`
      SELECT 
        COUNT(id) as total,
        SUM(CASE WHEN status = 'To Do' THEN 1 ELSE 0 END) as todo,
        SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN status = 'Review' THEN 1 ELSE 0 END) as review,
        SUM(CASE WHEN status = 'Done' THEN 1 ELSE 0 END) as done
      FROM tasks
    `);

    // 3. Task Priority Distribution
    const priorityStats = await db.all(`
      SELECT priority, COUNT(id) as count 
      FROM tasks 
      GROUP BY priority
    `);
    const priorities = { High: 0, Medium: 0, Low: 0 };
    priorityStats.forEach(row => {
      if (priorities[row.priority] !== undefined) {
        priorities[row.priority] = row.count;
      }
    });

    // 4. Upcoming Deadlines (tasks due soon, not completed)
    const upcomingDeadlines = await db.all(`
      SELECT t.id, t.title, t.due_date, t.priority, t.status, p.name as project_name, u.name as assignee_name, u.avatar as assignee_avatar
      FROM tasks t
      JOIN projects p ON t.project_id = p.id
      LEFT JOIN users u ON t.assignee_id = u.id
      WHERE t.status != 'Done' AND t.due_date IS NOT NULL AND t.due_date != ''
      ORDER BY t.due_date ASC
      LIMIT 6
    `);

    // 5. Recent Activity Logs (cross-project)
    const recentActivities = await db.all(`
      SELECT al.*, p.name as project_name, u.name as user_name, u.avatar as user_avatar
      FROM activity_logs al
      JOIN projects p ON al.project_id = p.id
      LEFT JOIN users u ON al.user_id = u.id
      ORDER BY al.created_at DESC
      LIMIT 10
    `);

    // 6. Member workload overview
    const memberWorkloads = await db.all(`
      SELECT u.id, u.name, u.role, u.avatar,
        COUNT(t.id) as total_tasks,
        SUM(CASE WHEN t.status != 'Done' THEN 1 ELSE 0 END) as active_tasks
      FROM users u
      LEFT JOIN tasks t ON u.id = t.assignee_id
      GROUP BY u.id
      ORDER BY active_tasks DESC
    `);

    res.json({
      projects: {
        total: projectStats.total || 0,
        active: projectStats.active || 0,
        planning: projectStats.planning || 0,
        completed: projectStats.completed || 0,
        on_hold: projectStats.on_hold || 0
      },
      tasks: {
        total: taskStats.total || 0,
        todo: taskStats.todo || 0,
        in_progress: taskStats.in_progress || 0,
        review: taskStats.review || 0,
        done: taskStats.done || 0
      },
      priorities,
      upcomingDeadlines,
      recentActivities,
      memberWorkloads
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
