const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const Project = require('../models/Project');
const { protect } = require('../middleware/auth.middleware');

// Create task
router.post('/', protect, async (req, res) => {
  try {
    let { title, description, project, assignee, dueDate } = req.body;
    
    // Check if project exists and user has access
    const projectDoc = await Project.findById(project);
    if (!projectDoc) return res.status(404).json({ message: 'Project not found' });
    
    if (req.user.role !== 'Admin' && !projectDoc.members.some(m => m.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Not authorized to create tasks in this project' });
    }

    // Sanitize inputs for Mongoose
    if (!assignee) assignee = undefined;
    if (!dueDate) dueDate = undefined;

    const task = await Task.create({
      title,
      description,
      project,
      assignee,
      dueDate
    });
    
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get tasks for a project
router.get('/project/:projectId', protect, async (req, res) => {
  try {
    const tasks = await Task.find({ project: req.params.projectId }).populate('assignee', 'name email');
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user tasks (Dashboard)
router.get('/my-tasks', protect, async (req, res) => {
  try {
    const tasks = await Task.find({ assignee: req.user._id }).populate('project', 'name');
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update task status
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // Ensure only assignee or admin can change status
    if (req.user.role !== 'Admin' && (!task.assignee || task.assignee.toString() !== req.user._id.toString())) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    task.status = status;
    await task.save();
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update task full details (Admin only)
router.put('/:id', protect, async (req, res) => {
  try {
    let { title, description, assignee, dueDate, status } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // Ensure only Admin can update full details
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to edit this task' });
    }

    task.title = title || task.title;
    task.description = description !== undefined ? description : task.description;
    task.assignee = assignee ? assignee : undefined;
    
    if (dueDate === '') {
       task.dueDate = undefined; // clear date if empty string sent
    } else if (dueDate) {
       task.dueDate = dueDate;
    }
    
    task.status = status || task.status;

    await task.save();
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
