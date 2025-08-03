// Todo App JavaScript
class TodoApp {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('vibeCodingTasks')) || [];
        this.currentFilters = {
            status: 'all',
            priority: 'all'
        };
        this.sortBy = 'dueDate';
        this.editingTaskId = null;
        
        this.initializeElements();
        this.bindEvents();
        this.renderTasks();
        this.updateStats();
        this.setDefaultDueDate();
    }

    initializeElements() {
        // Form elements
        this.addTaskForm = document.getElementById('addTaskForm');
        this.taskInput = document.getElementById('taskInput');
        this.dueDateInput = document.getElementById('dueDateInput');
        this.prioritySelect = document.getElementById('prioritySelect');
        
        // Filter elements
        this.statusFilter = document.getElementById('statusFilter');
        this.priorityFilter = document.getElementById('priorityFilter');
        this.sortBySelect = document.getElementById('sortBy');
        
        // Display elements
        this.tasksList = document.getElementById('tasksList');
        this.emptyState = document.getElementById('emptyState');
        this.pendingCount = document.getElementById('pendingCount');
        this.completedCount = document.getElementById('completedCount');
        
        // Modal elements
        this.editModal = document.getElementById('editModal');
        this.editTaskForm = document.getElementById('editTaskForm');
        this.editTaskInput = document.getElementById('editTaskInput');
        this.editDueDateInput = document.getElementById('editDueDateInput');
        this.editPrioritySelect = document.getElementById('editPrioritySelect');
        this.closeModal = document.getElementById('closeModal');
        this.cancelEdit = document.getElementById('cancelEdit');
        
        // Template
        this.taskTemplate = document.getElementById('taskTemplate');
    }

    bindEvents() {
        // Add task form
        this.addTaskForm.addEventListener('submit', (e) => this.handleAddTask(e));
        
        // Filter events
        this.statusFilter.addEventListener('change', () => this.handleFilterChange());
        this.priorityFilter.addEventListener('change', () => this.handleFilterChange());
        this.sortBySelect.addEventListener('change', () => this.handleSortChange());
        
        // Modal events
        this.closeModal.addEventListener('click', () => this.closeEditModal());
        this.cancelEdit.addEventListener('click', () => this.closeEditModal());
        this.editTaskForm.addEventListener('submit', (e) => this.handleEditTask(e));
        
        // Close modal on outside click
        this.editModal.addEventListener('click', (e) => {
            if (e.target === this.editModal) {
                this.closeEditModal();
            }
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
    }

    setDefaultDueDate() {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowString = tomorrow.toISOString().split('T')[0];
        this.dueDateInput.value = tomorrowString;
    }

    handleAddTask(e) {
        e.preventDefault();
        
        const title = this.taskInput.value.trim();
        const dueDate = this.dueDateInput.value;
        const priority = this.prioritySelect.value;
        
        if (!title) {
            this.showNotification('Please enter a task title', 'error');
            return;
        }
        
        const task = {
            id: Date.now().toString(),
            title,
            dueDate,
            priority,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        this.tasks.push(task);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        
        // Reset form
        this.taskInput.value = '';
        this.setDefaultDueDate();
        this.prioritySelect.value = 'medium';
        
        this.showNotification('Task added successfully!', 'success');
        this.taskInput.focus();
    }

    handleEditTask(e) {
        e.preventDefault();
        
        const title = this.editTaskInput.value.trim();
        const dueDate = this.editDueDateInput.value;
        const priority = this.editPrioritySelect.value;
        
        if (!title) {
            this.showNotification('Please enter a task title', 'error');
            return;
        }
        
        const taskIndex = this.tasks.findIndex(task => task.id === this.editingTaskId);
        if (taskIndex !== -1) {
            this.tasks[taskIndex] = {
                ...this.tasks[taskIndex],
                title,
                dueDate,
                priority
            };
            
            this.saveTasks();
            this.renderTasks();
            this.closeEditModal();
            this.showNotification('Task updated successfully!', 'success');
        }
    }

    handleFilterChange() {
        this.currentFilters.status = this.statusFilter.value;
        this.currentFilters.priority = this.priorityFilter.value;
        this.renderTasks();
    }

    handleSortChange() {
        this.sortBy = this.sortBySelect.value;
        this.renderTasks();
    }

    handleTaskStatusChange(taskId) {
        console.log('Task status change triggered for task:', taskId);
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            console.log('Task completion status updated:', task.completed);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            
            const status = task.completed ? 'completed' : 'marked as pending';
            this.showNotification(`Task ${status}!`, 'success');
        } else {
            console.error('Task not found with ID:', taskId);
        }
    }

    handleEditTaskClick(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            this.editingTaskId = taskId;
            this.editTaskInput.value = task.title;
            this.editDueDateInput.value = task.dueDate;
            this.editPrioritySelect.value = task.priority;
            this.openEditModal();
        }
    }

    handleDeleteTask(taskId) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(t => t.id !== taskId);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.showNotification('Task deleted successfully!', 'success');
        }
    }

    openEditModal() {
        this.editModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        this.editTaskInput.focus();
    }

    closeEditModal() {
        this.editModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        this.editingTaskId = null;
    }

    handleKeyboardShortcuts(e) {
        // Ctrl/Cmd + Enter to add task
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && document.activeElement === this.taskInput) {
            this.addTaskForm.dispatchEvent(new Event('submit'));
        }
        
        // Escape to close modal
        if (e.key === 'Escape' && this.editModal.style.display === 'block') {
            this.closeEditModal();
        }
    }

    getFilteredAndSortedTasks() {
        let filteredTasks = this.tasks.filter(task => {
            const statusMatch = this.currentFilters.status === 'all' || 
                              (this.currentFilters.status === 'completed' && task.completed) ||
                              (this.currentFilters.status === 'pending' && !task.completed);
            
            const priorityMatch = this.currentFilters.priority === 'all' || 
                                task.priority === this.currentFilters.priority;
            
            return statusMatch && priorityMatch;
        });

        // Sort tasks
        filteredTasks.sort((a, b) => {
            switch (this.sortBy) {
                case 'dueDate':
                    if (!a.dueDate && !b.dueDate) return 0;
                    if (!a.dueDate) return 1;
                    if (!b.dueDate) return -1;
                    return new Date(a.dueDate) - new Date(b.dueDate);
                
                case 'priority':
                    const priorityOrder = { high: 3, medium: 2, low: 1 };
                    return priorityOrder[b.priority] - priorityOrder[a.priority];
                
                case 'created':
                    return new Date(b.createdAt) - new Date(a.createdAt);
                
                case 'alphabetical':
                    return a.title.localeCompare(b.title);
                
                default:
                    return 0;
            }
        });

        return filteredTasks;
    }

    renderTasks() {
        const filteredTasks = this.getFilteredAndSortedTasks();
        
        if (filteredTasks.length === 0) {
            this.tasksList.style.display = 'none';
            this.emptyState.style.display = 'block';
        } else {
            this.tasksList.style.display = 'block';
            this.emptyState.style.display = 'none';
            
            this.tasksList.innerHTML = '';
            
            filteredTasks.forEach(task => {
                const taskElement = this.createTaskElement(task);
                this.tasksList.appendChild(taskElement);
            });
        }
    }

    createTaskElement(task) {
        const template = this.taskTemplate.content.cloneNode(true);
        const taskItem = template.querySelector('.task-item');
        
        // Set task ID
        taskItem.dataset.taskId = task.id;
        
        // Set task title
        const taskTitle = taskItem.querySelector('.task-title');
        taskTitle.textContent = task.title;
        
        // Set due date
        const dueDateText = taskItem.querySelector('.due-date-text');
        if (task.dueDate) {
            const dueDate = new Date(task.dueDate);
            const today = new Date();
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            
            let dateText = dueDate.toLocaleDateString();
            if (dueDate.toDateString() === today.toDateString()) {
                dateText += ' (Today)';
            } else if (dueDate.toDateString() === tomorrow.toDateString()) {
                dateText += ' (Tomorrow)';
            } else if (dueDate < today) {
                dateText += ' (Overdue)';
                taskItem.classList.add('overdue');
            }
            
            dueDateText.textContent = dateText;
        } else {
            dueDateText.textContent = 'No due date';
        }
        
        // Set priority
        const priorityText = taskItem.querySelector('.priority-text');
        priorityText.textContent = task.priority;
        taskItem.classList.add(`priority-${task.priority}`);
        
        // Set completion status
        const checkbox = taskItem.querySelector('.task-status');
        checkbox.checked = task.completed;
        
        if (task.completed) {
            taskItem.classList.add('completed');
        }
        
        // Bind events
        checkbox.addEventListener('change', () => this.handleTaskStatusChange(task.id));
        
        // Also bind click event to the custom checkbox icon for better UX
        const checkIcon = taskItem.querySelector('.check-icon');
        const taskCheckbox = taskItem.querySelector('.task-checkbox');
        
        // Click on the icon
        checkIcon.addEventListener('click', (e) => {
            e.stopPropagation();
            checkbox.checked = !checkbox.checked;
            checkbox.dispatchEvent(new Event('change'));
        });
        
        // Click on the checkbox container
        taskCheckbox.addEventListener('click', (e) => {
            e.stopPropagation();
            checkbox.checked = !checkbox.checked;
            checkbox.dispatchEvent(new Event('change'));
        });
        
        const editBtn = taskItem.querySelector('.edit-btn');
        editBtn.addEventListener('click', () => this.handleEditTaskClick(task.id));
        
        const deleteBtn = taskItem.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => this.handleDeleteTask(task.id));
        
        return taskItem;
    }

    updateStats() {
        const pending = this.tasks.filter(task => !task.completed).length;
        const completed = this.tasks.filter(task => task.completed).length;
        
        this.pendingCount.textContent = pending;
        this.completedCount.textContent = completed;
    }

    saveTasks() {
        localStorage.setItem('vibeCodingTasks', JSON.stringify(this.tasks));
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#6366f1'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 0.5rem;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-weight: 500;
            transform: translateX(100%);
            transition: transform 0.3s ease-in-out;
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Utility methods
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    isOverdue(dueDate) {
        if (!dueDate) return false;
        return new Date(dueDate) < new Date();
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});

// Add some sample data for demonstration (remove in production)
function addSampleData() {
    const sampleTasks = [
        {
            id: '1',
            title: 'Complete project documentation',
            dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            priority: 'high',
            completed: false,
            createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: '2',
            title: 'Review code changes',
            dueDate: new Date().toISOString().split('T')[0],
            priority: 'medium',
            completed: false,
            createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
        },
        {
            id: '3',
            title: 'Update dependencies',
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            priority: 'low',
            completed: true,
            createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()
        }
    ];
    
    localStorage.setItem('vibeCodingTasks', JSON.stringify(sampleTasks));
}

// Uncomment the line below to add sample data for demonstration
// addSampleData(); 