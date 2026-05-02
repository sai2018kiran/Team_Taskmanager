import React, { useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const { data } = await api.get('/tasks/my-tasks');
      setTasks(data);
    } catch (error) {
      console.error('Error fetching tasks', error);
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      await api.put(`/tasks/${taskId}/status`, { status });
      fetchTasks();
    } catch (error) {
      console.error('Error updating status', error);
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'To Do': return <span className="badge badge-todo">To Do</span>;
      case 'In Progress': return <span className="badge badge-progress">In Progress</span>;
      case 'Done': return <span className="badge badge-done">Done</span>;
      default: return null;
    }
  };

  const isOverdue = (dueDate) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date() && status !== 'Done';
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>My Dashboard</h2>
        <div>
          <span className="badge badge-todo" style={{ marginRight: '0.5rem' }}>Total: {tasks.length}</span>
          <span className="badge badge-done">Done: {tasks.filter(t => t.status === 'Done').length}</span>
        </div>
      </div>

      <div className="grid md:grid-cols-2">
        <div className="card">
          <h3 className="mb-4">Active Tasks</h3>
          {tasks.filter(t => t.status !== 'Done').length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No active tasks. You're all caught up!</p>
          ) : (
            <div className="flex-col gap-4">
              {tasks.filter(t => t.status !== 'Done').map(task => (
                <div key={task._id} style={{ padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '0.5rem', borderLeft: isOverdue(task.dueDate) ? '4px solid var(--danger)' : '4px solid var(--primary-color)' }}>
                  <div className="flex justify-between items-center mb-2">
                    <h4 style={{ margin: 0 }}>{task.title}</h4>
                    {getStatusBadge(task.status)}
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Project: {task.project?.name}</p>
                  
                  <div className="flex justify-between items-center">
                    <span style={{ fontSize: '0.8rem', color: isOverdue(task.dueDate) ? 'var(--danger)' : 'var(--text-secondary)' }}>
                      {task.dueDate ? `Due: ${new Date(task.dueDate).toLocaleDateString()}` : 'No due date'}
                    </span>
                    <select 
                      className="form-control" 
                      style={{ width: '130px', padding: '0.3rem 0.5rem', fontSize: '0.8rem' }}
                      value={task.status}
                      onChange={(e) => handleStatusChange(task._id, e.target.value)}
                    >
                      <option value="To Do">To Do</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Done">Done</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="mb-4">Completed Tasks</h3>
          {tasks.filter(t => t.status === 'Done').length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No completed tasks yet.</p>
          ) : (
            <div className="flex-col gap-4">
              {tasks.filter(t => t.status === 'Done').map(task => (
                <div key={task._id} style={{ padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '0.5rem', borderLeft: '4px solid var(--success)', opacity: 0.7 }}>
                  <div className="flex justify-between items-center mb-2">
                    <h4 style={{ margin: 0, textDecoration: 'line-through' }}>{task.title}</h4>
                    {getStatusBadge(task.status)}
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Project: {task.project?.name}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
