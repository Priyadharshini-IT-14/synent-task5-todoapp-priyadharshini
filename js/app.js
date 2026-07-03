class TodoApp {

    constructor() {

        this.ui = new UIManager();

        this.tasks = StorageManager.getTasks();

        this.editingTaskId = null;

        this.init();

    }

    /* ==========================
        Initialize App
    ========================== */

    init() {

        // Apply saved theme
        this.ui.applyTheme(StorageManager.getTheme());

        // Initial render
        this.ui.refresh(this.tasks);

        // Bind events
        this.bindEvents();

    }

    /* ==========================
        Event Binding
    ========================== */

    bindEvents() {

        // Search
        this.ui.bindSearch(() => {
            this.ui.renderTasks(this.tasks);
        });

        // Filter
        this.ui.bindFilter(() => {
            this.ui.renderTasks(this.tasks);
        });

        // Theme
        this.ui.bindTheme();

        // Modal controls
        this.ui.bindModalControls();

        // Task actions
        this.ui.bindTaskActions(
            (id) => this.handleComplete(id),
            (id) => this.handleEdit(id),
            (id) => this.handleDelete(id)
        );

	this.ui.bindSidebar(() => {
    this.ui.renderTasks(this.tasks);
});

        // Form submit
        this.ui.form.addEventListener("submit", (e) => {

            e.preventDefault();

            this.handleSubmit();

        });

        // Keyboard shortcuts
        this.ui.bindKeyboardShortcuts(() => {
            this.handleSubmit();
        });

    }

    /* ==========================
        Create / Update Task
    ========================== */

    handleSubmit() {

        const title =
            document.getElementById("taskTitle").value.trim();

        if (!title) {
            Utils.showToast("Title is required", "error");
            return;
        }

        const taskData = {

            id: this.editingTaskId || Utils.generateId(),

            title,

            description:
                document.getElementById("taskDescription").value,

            category:
                document.getElementById("taskCategory").value,

            priority:
                document.getElementById("taskPriority").value,

            date:
                document.getElementById("taskDate").value,

            completed: false

        };

        if (this.editingTaskId) {

            const existing =
                this.tasks.find(
                    t => t.id === this.editingTaskId
                );

            taskData.completed =
                existing?.completed || false;

            StorageManager.updateTask(
                this.editingTaskId,
                taskData
            );

            Utils.showToast("Task updated");

            this.editingTaskId = null;

        } else {

            StorageManager.addTask(taskData);

            Utils.showToast("Task added");

        }

        this.tasks = StorageManager.getTasks();

        this.ui.refresh(this.tasks);

        this.ui.closeModal();

    }

    /* ==========================
        Complete Task
    ========================== */

    handleComplete(id) {

        StorageManager.toggleTask(id);

        this.tasks = StorageManager.getTasks();

        this.ui.refresh(this.tasks);

    }

    /* ==========================
        Edit Task
    ========================== */

    handleEdit(id) {

        const task =
            this.tasks.find(t => t.id === id);

        if (!task) return;

        this.editingTaskId = id;

        this.ui.fillForm(task);

        this.ui.openModal();

    }

    /* ==========================
        Delete Task
    ========================== */

    handleDelete(id) {

        StorageManager.deleteTask(id);

        this.tasks = StorageManager.getTasks();

        this.ui.refresh(this.tasks);

        Utils.showToast("Task deleted", "warning");

    }

}

/* ==========================
    Start App
========================== */

document.addEventListener("DOMContentLoaded", () => {

    new TodoApp();

});