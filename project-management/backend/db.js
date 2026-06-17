import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, 'database.sqlite');

let db = null;

export async function getDbConnection() {
  if (db) return db;

  db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  // Enable foreign keys
  await db.run('PRAGMA foreign_keys = ON');

  return db;
}

export async function initDb() {
  const connection = await getDbConnection();

  // Create Users Table
  await connection.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      avatar TEXT,
      role TEXT NOT NULL
    )
  `);

  // Create Projects Table
  await connection.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'Planning',
      priority TEXT NOT NULL DEFAULT 'Medium',
      start_date TEXT,
      end_date TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create Tasks Table
  await connection.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER NOT NULL,
      assignee_id INTEGER,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'To Do',
      priority TEXT NOT NULL DEFAULT 'Medium',
      due_date TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE,
      FOREIGN KEY(assignee_id) REFERENCES users(id) ON DELETE SET NULL
    )
  `);

  // Create Subtasks Table
  await connection.exec(`
    CREATE TABLE IF NOT EXISTS subtasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      is_completed INTEGER DEFAULT 0,
      FOREIGN KEY(task_id) REFERENCES tasks(id) ON DELETE CASCADE
    )
  `);

  // Create Comments Table
  await connection.exec(`
    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      text TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(task_id) REFERENCES tasks(id) ON DELETE CASCADE,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Create Activity Logs Table
  await connection.exec(`
    CREATE TABLE IF NOT EXISTS activity_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER NOT NULL,
      user_id INTEGER,
      action TEXT NOT NULL,
      details TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
    )
  `);

  // Seed Data if Users table is empty
  const userCount = await connection.get('SELECT COUNT(*) as count FROM users');
  if (userCount.count === 0) {
    console.log('Database empty. Seeding mock data...');

    // Seed Users (using initials for placeholder avatars since they fit CSS designs well)
    const users = [
      { name: 'Sarah Connor', email: 'sarah@example.com', role: 'Project Manager', avatar: 'SC' },
      { name: 'John Doe', email: 'john@example.com', role: 'Lead Frontend Developer', avatar: 'JD' },
      { name: 'Jane Smith', email: 'jane@example.com', role: 'UI/UX Designer', avatar: 'JS' },
      { name: 'Alex Rivera', email: 'alex@example.com', role: 'Backend Developer', avatar: 'AR' }
    ];

    for (const u of users) {
      await connection.run(
        'INSERT INTO users (name, email, role, avatar) VALUES (?, ?, ?, ?)',
        [u.name, u.email, u.role, u.avatar]
      );
    }

    // Seed Projects
    const projects = [
      {
        name: 'Phoenix Platform Rebuild',
        description: 'Replatforming our legacy client dashboard to a modular design system using React and Vite, targeting a 40% improvement in load times and modern glassmorphic interface.',
        status: 'Active',
        priority: 'High',
        start_date: '2026-06-01',
        end_date: '2026-08-30'
      },
      {
        name: 'Aether Brand Strategy',
        description: 'Creating the complete design system, UI guidelines, components, typography standards, and interactive color palettes for our next-generation product suite.',
        status: 'Planning',
        priority: 'Medium',
        start_date: '2026-07-01',
        end_date: '2026-09-15'
      },
      {
        name: 'Helios Mobile App',
        description: 'Mobile companion application leveraging React Native to provide real-time dashboard notifications, task management, and communication tools for remote teams.',
        status: 'Completed',
        priority: 'Medium',
        start_date: '2026-01-15',
        end_date: '2026-05-30'
      }
    ];

    for (const p of projects) {
      await connection.run(
        'INSERT INTO projects (name, description, status, priority, start_date, end_date) VALUES (?, ?, ?, ?, ?, ?)',
        [p.name, p.description, p.status, p.priority, p.start_date, p.end_date]
      );
    }

    // Seed Tasks for Project 1 (Phoenix Platform Rebuild - Active)
    // Project ID 1
    const tasksP1 = [
      {
        project_id: 1,
        assignee_id: 3, // Jane Smith
        title: 'Design high-fidelity UI layout wireframes',
        description: 'Draft the final layout with glassmorphic cards, typography grid, color options, and interactive dark theme components.',
        status: 'Review',
        priority: 'High',
        due_date: '2026-06-20'
      },
      {
        project_id: 1,
        assignee_id: 2, // John Doe
        title: 'Set up Vite React project & integrate Tailwind CSS v4',
        description: 'Configure standard Vite project structure, tailwind configuration, custom utility styling, and install necessary dependencies.',
        status: 'In Progress',
        priority: 'High',
        due_date: '2026-06-25'
      },
      {
        project_id: 1,
        assignee_id: 4, // Alex Rivera
        title: 'Draft API endpoints schema & design SQLite DB structure',
        description: 'Setup the Express backend structure, create database setup script with SQLite3, and code endpoints for task management and analytics.',
        status: 'Done',
        priority: 'Medium',
        due_date: '2026-06-12'
      },
      {
        project_id: 1,
        assignee_id: 1, // Sarah Connor
        title: 'Align with client on security and SSO requirements',
        description: 'Coordinate a virtual meeting with client IT division to decide between OAuth2 or basic SSO integration.',
        status: 'To Do',
        priority: 'Medium',
        due_date: '2026-07-05'
      }
    ];

    for (const t of tasksP1) {
      const result = await connection.run(
        'INSERT INTO tasks (project_id, assignee_id, title, description, status, priority, due_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [t.project_id, t.assignee_id, t.title, t.description, t.status, t.priority, t.due_date]
      );
      
      const taskId = result.lastID;

      // Seed Subtasks
      if (t.status === 'Done') {
        await connection.run('INSERT INTO subtasks (task_id, title, is_completed) VALUES (?, ?, 1)', [taskId, 'Create database tables']);
        await connection.run('INSERT INTO subtasks (task_id, title, is_completed) VALUES (?, ?, 1)', [taskId, 'Connect Express server']);
      } else if (t.status === 'In Progress') {
        await connection.run('INSERT INTO subtasks (task_id, title, is_completed) VALUES (?, ?, 1)', [taskId, 'Install Vite and standard plugins']);
        await connection.run('INSERT INTO subtasks (task_id, title, is_completed) VALUES (?, ?, 0)', [taskId, 'Configure custom backdrop blur Tailwind utilities']);
        await connection.run('INSERT INTO subtasks (task_id, title, is_completed) VALUES (?, ?, 0)', [taskId, 'Create layout container components']);
      } else if (t.status === 'Review') {
        await connection.run('INSERT INTO subtasks (task_id, title, is_completed) VALUES (?, ?, 1)', [taskId, 'Sketch core dashboard wireframes']);
        await connection.run('INSERT INTO subtasks (task_id, title, is_completed) VALUES (?, ?, 1)', [taskId, 'Create custom component variations (glass, glowing)']);
        await connection.run('INSERT INTO subtasks (task_id, title, is_completed) VALUES (?, ?, 0)', [taskId, 'Export SVG logo graphics and background meshes']);
      }

      // Seed comments
      if (t.status === 'Review') {
        await connection.run('INSERT INTO comments (task_id, user_id, text) VALUES (?, ?, ?)', [
          taskId, 3, 'Just uploaded the Figma designs. Please look at the glow card states!'
        ]);
        await connection.run('INSERT INTO comments (task_id, user_id, text) VALUES (?, ?, ?)', [
          taskId, 1, 'Wow Jane, the glassmorphism layout looks stunning. Ready for John to review coding difficulty.'
        ]);
      }
    }

    // Seed Tasks for Project 2 (Aether Brand Strategy - Planning)
    // Project ID 2
    const tasksP2 = [
      {
        project_id: 2,
        assignee_id: 3, // Jane Smith
        title: 'Conduct target audience visual style survey',
        description: 'Organize a 10-question visual direction survey to gather design opinions on current tech design styles.',
        status: 'To Do',
        priority: 'Low',
        due_date: '2026-07-15'
      },
      {
        project_id: 2,
        assignee_id: 1, // Sarah Connor
        title: 'Formulate budget framework and resource planning',
        description: 'Document external software subscriptions, freelancers, and hardware purchases for brand creation.',
        status: 'To Do',
        priority: 'Medium',
        due_date: '2026-07-20'
      }
    ];

    for (const t of tasksP2) {
      await connection.run(
        'INSERT INTO tasks (project_id, assignee_id, title, description, status, priority, due_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [t.project_id, t.assignee_id, t.title, t.description, t.status, t.priority, t.due_date]
      );
    }

    // Seed Tasks for Project 3 (Helios Mobile App - Completed)
    // Project ID 3
    const tasksP3 = [
      {
        project_id: 3,
        assignee_id: 4, // Alex Rivera
        title: 'Configure Apple Developer & Google Play Store accounts',
        description: 'Obtain company security keys, register bundles, write details metadata and store descriptions.',
        status: 'Done',
        priority: 'High',
        due_date: '2026-05-15'
      },
      {
        project_id: 3,
        assignee_id: 2, // John Doe
        title: 'Implement push notifications trigger workflow',
        description: 'Integrate FCM push services with backend server and handle device state tokens inside app storage.',
        status: 'Done',
        priority: 'Medium',
        due_date: '2026-05-22'
      }
    ];

    for (const t of tasksP3) {
      await connection.run(
        'INSERT INTO tasks (project_id, assignee_id, title, description, status, priority, due_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [t.project_id, t.assignee_id, t.title, t.description, t.status, t.priority, t.due_date]
      );
    }

    // Seed Activity Logs
    const activities = [
      { project_id: 1, user_id: 4, action: 'created', details: 'created API schemas and database tables.' },
      { project_id: 1, user_id: 3, action: 'updated', details: 'uploaded the high-fidelity visual layout templates.' },
      { project_id: 1, user_id: 2, action: 'updated', details: 'started setting up Vite and Tailwind CSS build configs.' },
      { project_id: 3, user_id: 4, action: 'completed', details: 'successfully published Helios Companion App on the App Store.' }
    ];

    for (const act of activities) {
      await connection.run(
        'INSERT INTO activity_logs (project_id, user_id, action, details) VALUES (?, ?, ?, ?)',
        [act.project_id, act.user_id, act.action, act.details]
      );
    }

    console.log('Seeding completed successfully!');
  }
}
