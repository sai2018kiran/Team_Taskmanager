import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';

const ProjectDetails = () => {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [newTask, setNewTask] = useState({ title: '', description: '', assignee: '', dueDate: '', status: 'To Do' });
  const [selectedMember, setSelectedMember] = useState('');
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchProjectDetails();
    fetchTasks();
    if (user?.role === 'Admin') {
      fetchUsers();
    }
  }, [id, user]);

  const fetchProjectDetails = async () => {
    try {
      const { data } = await api.get(`/projects/${id}`);
      setProject(data);
    } catch (error) {
      console.error('Error fetching project', error);
    }
  };

  const fetchTasks = async () => {
    try {
      const { data } = await api.get(`/tasks/project/${id}`);
      setTasks(data);
    } catch (error) {
      console.error('Error fetching tasks', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users', error);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingTaskId(null);
    setNewTask({ title: '', description: '', assignee: '', dueDate: '', status: 'To Do' });
    setShowTaskModal(true);
  };

  const handleOpenEditModal = (task) => {
    setEditingTaskId(task._id);
    setNewTask({
      title: task.title,
      description: task.description || '',
      assignee: task.assignee ? task.assignee._id : '',
      dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
      status: task.status
    });
    setShowTaskModal(true);
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    try {
      if (editingTaskId) {
        await api.put(`/tasks/${editingTaskId}`, newTask);
      } else {
        await api.post('/tasks', { ...newTask, project: id });
      }
      setShowTaskModal(false);
      setNewTask({ title: '', description: '', assignee: '', dueDate: '', status: 'To Do' });
      setEditingTaskId(null);
      fetchTasks();
    } catch (error) {
      console.error('Error saving task', error);
      alert(error.response?.data?.message || 'Error saving task');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedMember) return;
    try {
      const currentMembers = project.members.map(m => m._id);
      if (currentMembers.includes(selectedMember)) {
        alert('User is already a member');
        return;
      }
      await api.put(`/projects/${id}/members`, { members: [...currentMembers, selectedMember] });
      setShowMemberModal(false);
      setSelectedMember('');
      fetchProjectDetails();
    } catch (error) {
      console.error('Error adding member', error);
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      await api.put(`/tasks/${taskId}/status`, { status });
      fetchTasks();
    } catch (error) {
      console.error('Error updating status', error);
      alert(error.response?.data?.message || 'Error updating status');
    }
  };

  if (!project) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <div className="card mb-4" style={{ background: 'linear-gradient(to right, rgba(30,41,59,0.9), rgba(15,23,42,0.9))' }}>
        <div className="flex justify-between items-center">
          <div>
            <h2 className="mb-2">{project.name}</h2>
            <p style={{ color: 'var(--text-secondary)' }}>{project.description}</p>
          </div>
          <div className="text-right">
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Owner: {project.owner?.name}</p>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Members: {project.members.length}</p>
          </div>
        </div>
        
        {user?.role === 'Admin' && (
          <div className="mt-4 flex gap-4">
            <button className="btn btn-primary" onClick={handleOpenCreateModal}>+ Add Task</button>
            <button className="btn btn-secondary" onClick={() => setShowMemberModal(true)}>+ Add Member</button>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-3">
        {/* Kanban Board Columns */}
        {['To Do', 'In Progress', 'Done'].map(status => (
          <div key={status} className="card" style={{ background: 'rgba(15,23,42,0.4)', border: '1px dashed var(--border-color)' }}>
            <h3 className="text-center mb-4 pb-2" style={{ borderBottom: '1px solid var(--border-color)' }}>{status}</h3>
            <div className="flex-col gap-4">
              {tasks.filter(t => t.status === status).map(task => (
                <div key={task._id} className="card" style={{ padding: '1rem', background: 'rgba(30,41,59,0.8)' }}>
                  <div className="flex justify-between items-center mb-1">
                    <h4 style={{ margin: 0 }}>{task.title}</h4>
                    {user?.role === 'Admin' && (
                      <button 
                        onClick={() => handleOpenEditModal(task)}
                        style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: '0.8rem' }}
                      >
                        Edit
                      </button>
                    )}
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>{task.description}</p>
                  
                  <div className="flex justify-between items-center" style={{ fontSize: '0.8rem' }}>
                    <div style={{ color: 'var(--accent-color)' }}>
                      {task.assignee ? task.assignee.name : 'Unassigned'}
                    </div>
                    {(user?.role === 'Admin' || (task.assignee && task.assignee._id === user?._id)) && (
                      <select 
                        className="form-control" 
                        style={{ width: 'auto', padding: '0.2rem', fontSize: '0.75rem' }}
                        value={task.status}
                        onChange={(e) => handleStatusChange(task._id, e.target.value)}
                      >
                        <option value="To Do">To Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Done">Done</option>
                      </select>
                    )}
                  </div>
                </div>
              ))}
              {tasks.filter(t => t.status === status).length === 0 && (
                <div className="text-center" style={{ color: 'var(--text-secondary)', padding: '1rem 0' }}>No tasks</div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Task Modal */}
      {showTaskModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div className="card" style={{ width: '400px', maxWidth: '90%' }}>
            <h3 className="mb-4">{editingTaskId ? 'Edit Task' : 'Create Task'}</h3>
            <form onSubmit={handleSaveTask}>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input type="text" className="form-control" value={newTask.title} onChange={(e) => setNewTask({...newTask, title: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" value={newTask.description} onChange={(e) => setNewTask({...newTask, description: e.target.value})} rows="2"></textarea>
              </div>
              <div className="form-group">
                <label className="form-label">Assignee</label>
                <select className="form-control" value={newTask.assignee} onChange={(e) => setNewTask({...newTask, assignee: e.target.value})}>
                  <option value="">Unassigned</option>
                  {project.members.map(m => (
                    <option key={m._id} value={m._id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input type="date" className="form-control" value={newTask.dueDate} onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})} />
              </div>
              <div className="flex justify-between mt-4">
                <button type="button" className="btn btn-secondary" onClick={() => setShowTaskModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingTaskId ? 'Save Changes' : 'Create Task'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Member Modal */}
      {showMemberModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div className="card" style={{ width: '400px', maxWidth: '90%' }}>
            <h3 className="mb-4">Add Member</h3>
            <form onSubmit={handleAddMember}>
              <div className="form-group">
                <label className="form-label">Select User</label>
                <select className="form-control" value={selectedMember} onChange={(e) => setSelectedMember(e.target.value)} required>
                  <option value="">Choose a user...</option>
                  {users.filter(u => !project.members.find(m => m._id === u._id)).map(u => (
                    <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-between mt-4">
                <button type="button" className="btn btn-secondary" onClick={() => setShowMemberModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Member</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetails;
