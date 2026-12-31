import { Task } from '../models/Task.js';
import { Goal } from '../models/Goal.js';
import { Report } from '../models/Report.js';
import { ChatSession } from '../models/ChatSession.js';

// Seeds starter records in MongoDB once when a new user registers so their workspace
// is immediately useful and editable against the real database.
export async function seedUserWorkspace(userId) {
  const [taskCount, goalCount, reportCount, chatCount] = await Promise.all([
    Task.countDocuments({ userId }),
    Goal.countDocuments({ userId }),
    Report.countDocuments({ userId }),
    ChatSession.countDocuments({ userId }),
  ]);

  const ops = [];

  if (taskCount === 0) {
    ops.push(
      Task.insertMany([
        { userId, title: 'Configure MongoDB Atlas network access & backups', category: 'Database', priority: 'High', done: true, duration: '25m' },
        { userId, title: 'Connect GitHub OAuth credentials in server/.env', category: 'Backend', priority: 'Medium', done: false, duration: '40m' },
        { userId, title: 'Add Gemini API key for live AI assistant responses', category: 'AI', priority: 'Medium', done: false, duration: '20m' },
        { userId, title: 'Review first code analysis snapshot', category: 'Quality', priority: 'Low', done: false, duration: '30m' },
      ])
    );
  }

  if (goalCount === 0) {
    ops.push(
      Goal.insertMany([
        { userId, label: 'Deep Coding Time', current: 3.5, target: 6, unit: 'hrs', color: 'purple' },
        { userId, label: 'Commits Pushed', current: 5, target: 10, unit: 'commits', color: 'cyan' },
        { userId, label: 'Code Reviews', current: 2, target: 4, unit: 'reviews', color: 'emerald' },
        { userId, label: 'Focus Tasks Done', current: 1, target: 5, unit: 'tasks', color: 'amber' },
      ])
    );
  }

  if (reportCount === 0) {
    ops.push(
      Report.insertMany([
        {
          userId,
          title: 'Initial Workspace Baseline',
          period: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
          type: 'Productivity',
          status: 'Saved in MongoDB',
          score: 88,
          highlights: 'Real MongoDB Atlas persistence initialized for tasks, goals, chats, analyses, and project plans.',
        },
      ])
    );
  }

  if (chatCount === 0) {
    ops.push(
      ChatSession.create({
        userId,
        title: 'Welcome to DevMind AI',
        messages: [
          {
            role: 'assistant',
            isSimulation: !process.env.GEMINI_API_KEY,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            content:
              'Your conversation history is now persisted in MongoDB! Add GEMINI_API_KEY inside server/.env whenever you want live Gemini responses instead of structured preview templates.',
          },
        ],
      })
    );
  }

  await Promise.all(ops);
}
