class StudyPlanner {
    constructor() {
        this.tasks = [];
        this.init();
    }

    init() {
        this.bindEvents();
        this.setDefaultDateTime();
        this.render();
    }

    bindEvents() {
        document.getElementById('taskForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });
    }

    setDefaultDateTime() {
        const now = new Date();
        now.setHours(now.getHours() + 1);
        document.getElementById('taskDue').value = now.toISOString().slice(0, 16);
    }

    addTask() {
        const form = document.getElementById('taskForm');
        const task = {
            id: Date.now(),
            title: document.getElementById('taskTitle').value,
            subject: document.getElementById('taskSubject').value,
            description: document.getElementById('taskDescription').value,
            dueDate: new Date(document.getElementById('taskDue').value),
            priority: document.getElementById('taskPriority').value,
            completed: false,
            createdAt: new Date()
        };

        this.tasks.push(task);
        this.render();
        form.reset();
        this.setDefaultDateTime();
        this.showNotification('Task added successfully!', 'success');
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.render();
            this.showNotification(task.completed ? 'Task completed!' : 'Task marked as pending', 'success');
        }
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.render();
        this.showNotification('Task deleted', 'success');
    }

    isOverdue(task) {
        return !task.completed && new Date() > task.dueDate;
    }

    getTaskStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const pending = total - completed;
        const overdue = this.tasks.filter(t => this.isOverdue(t)).length;

        return { total, completed, pending, overdue };
    }

    updateProgress() {
        const stats = this.getTaskStats();
        const percentage = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

        // Update progress circle
        const ring = document.getElementById('progressRing');
        const circumference = 2 * Math.PI * 52;
        const offset = circumference - (percentage / 100) * circumference;
        ring.style.strokeDasharray = `${circumference} ${circumference}`;
        ring.style.strokeDashoffset = offset;

        document.getElementById('progressText').textContent = `${percentage}%`;

        // Update stats
        document.getElementById('totalTasks').textContent = stats.total;
        document.getElementById('completedTasks').textContent = stats.completed;
        document.getElementById('pendingTasks').textContent = stats.pending;
        document.getElementById('overdueTasks').textContent = stats.overdue;
    }

    formatDate(date) {
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    }

    renderTasks() {
        const taskList = document.getElementById('taskList');
        
        if (this.tasks.length === 0) {
            taskList.innerHTML = `
                <div class="empty-state">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                    </svg>
                    <h3>No tasks yet</h3>
                    <p>Add your first task to get started with your study planning!</p>
                </div>
            `;
            return;
        }

        const sortedTasks = [...this.tasks].sort((a, b) => {
            if (a.completed !== b.completed) {
                return a.completed ? 1 : -1;
            }
            return new Date(a.dueDate) - new Date(b.dueDate);
        });

        taskList.innerHTML = sortedTasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''} ${this.isOverdue(task) ? 'overdue' : ''}">
                <div class="task-header">
                    <div class="task-title">${task.title}</div>
                    <div class="task-subject">${task.subject}</div>
                </div>
                ${task.description ? `<p style="color: #718096; margin-bottom: 12px; font-size: 14px;">${task.description}</p>` : ''}
                <div class="task-meta">
                    <div class="task-due">
                        Due: ${this.formatDate(task.dueDate)}
                        ${this.isOverdue(task) ? '<span style="color: #E53E3E; font-weight: 600;"> (Overdue)</span>' : ''}
                    </div>
                    <div class="task-actions">
                        <button class="btn btn-small" onclick="planner.toggleTask(${task.id})">
                            ${task.completed ? '↩️ Undo' : '✅ Complete'}
                        </button>
                        <button class="btn btn-small btn-danger" onclick="planner.deleteTask(${task.id})">
                            🗑️ Delete
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderTimeline() {
        const timeline = document.getElementById('timeline');
        const upcomingTasks = this.tasks
            .filter(task => !task.completed)
            .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
            .slice(0, 10);

        if (upcomingTasks.length === 0) {
            timeline.innerHTML = `
                <div class="empty-state">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    <h3>No upcoming tasks</h3>
                    <p>Your study timeline will appear here once you add tasks with due dates.</p>
                </div>
            `;
            return;
        }

        timeline.innerHTML = upcomingTasks.map(task => `
            <div class="timeline-item ${this.isOverdue(task) ? 'overdue' : ''}">
                <h4 style="color: #2D3748; margin-bottom: 8px;">${task.title}</h4>
                <p style="color: #4A5568; font-size: 14px; margin-bottom: 10px;"><strong>${task.subject}</strong></p>
                ${task.description ? `<p style="color: #718096; font-size: 14px; margin-bottom: 10px;">${task.description}</p>` : ''}
                <div style="display: flex; justify-content: space-between; align-items: center; font-size: 14px;">
                    <span style="color: #718096;">
                        ${this.formatDate(task.dueDate)}
                        ${this.isOverdue(task) ? '<span style="color: #E53E3E; font-weight: 600;"> (Overdue)</span>' : ''}
                    </span>
                    <span style="background: ${task.priority === 'high' ? '#E53E3E' : task.priority === 'medium' ? '#ED8936' : '#38A169'}; color: white; padding: 2px 8px; border-radius: 12px; font-size: 12px;">
                        ${task.priority.toUpperCase()}
                    </span>
                </div>
            </div>
        `).join('');
    }

    render() {
        this.renderTasks();
        this.renderTimeline();
        this.updateProgress();
    }

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => notification.classList.add('show'), 100);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => document.body.removeChild(notification), 300);
        }, 3000);
    }
}

// Initialize the study planner
const planner = new StudyPlanner();