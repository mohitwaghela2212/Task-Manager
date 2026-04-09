const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const dataPath = path.join(__dirname, '../data/tasks.json');

// Helper to read data safely
const readTasks = () => {
    try {
        if (fs.existsSync(dataPath)) {
            const data = fs.readFileSync(dataPath, 'utf8');
            return JSON.parse(data);
        }
    } catch (err) {
        console.error('Error reading tasks:', err);
    }
    return []; // Return empty array if file missing or corrupt
};

// Helper to write data back
const writeTasks = (tasks) => {
    fs.writeFileSync(dataPath, JSON.stringify(tasks, null, 2), 'utf8');
};

// GET /tasks
router.get('/', (req, res) => {
    const tasks = readTasks();
    res.json(tasks);
});

// POST /tasks
router.post('/', (req, res) => {
    const { title, priority } = req.body;
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
        return res.status(400).json({ error: 'Valid title is required' });
    }

    const validPriorities = ['low', 'medium', 'high'];
    const taskPriority = validPriorities.includes(priority) ? priority : 'medium';

    const tasks = readTasks();
    const newTask = {
        id: uuidv4(),
        title: title.trim(),
        completed: false,
        priority: taskPriority,
        createdAt: new Date().toISOString()
    };
    
    tasks.push(newTask);
    writeTasks(tasks);

    res.status(201).json(newTask);
});

// PATCH /tasks/:id
router.patch('/:id', (req, res) => {
    const { id } = req.params;
    const { title, completed, priority } = req.body;

    const tasks = readTasks();
    const taskIndex = tasks.findIndex(t => t.id === id);

    if (taskIndex === -1) {
        return res.status(404).json({ error: 'Task not found' });
    }

    const task = tasks[taskIndex];

    if (title !== undefined) {
        if (typeof title !== 'string' || title.trim().length === 0) {
            return res.status(400).json({ error: 'Valid title is required for update' });
        }
        task.title = title.trim();
    }

    if (completed !== undefined) {
        if (typeof completed !== 'boolean') {
            return res.status(400).json({ error: 'Completed status must be a boolean' });
        }
        task.completed = completed;
    }

    if (priority !== undefined) {
        const validPriorities = ['low', 'medium', 'high'];
        if (!validPriorities.includes(priority)) {
            return res.status(400).json({ error: 'Priority must be low, medium, or high' });
        }
        task.priority = priority;
    }

    tasks[taskIndex] = task;
    writeTasks(tasks);

    res.json(task);
});

// DELETE /tasks/:id
router.delete('/:id', (req, res) => {
    const { id } = req.params;
    let tasks = readTasks();
    const initialLength = tasks.length;
    
    tasks = tasks.filter(t => t.id !== id);

    if (tasks.length === initialLength) {
        return res.status(404).json({ error: 'Task not found' });
    }

    writeTasks(tasks);
    res.status(200).json({ message: 'Task deleted successfully' });
});

module.exports = router;
