class UIManager {

    constructor() {

        this.taskList = document.getElementById("taskList");
        this.modal = document.getElementById("taskModal");
        this.form = document.getElementById("taskForm");
        this.searchInput = document.getElementById("searchInput");
        this.filterSelect = document.getElementById("filterSelect");

        this.currentFilter = "all";
        this.searchQuery = "";

    }

    /* ==========================
        Sidebar Filter (FIXED)
    ========================== */

    bindSidebar(callback) {

        const buttons = document.querySelectorAll(".nav-btn");

        buttons.forEach(btn => {

            btn.addEventListener("click", () => {

                buttons.forEach(b => b.classList.remove("active"));
                btn.classList.add("active");

                this.currentFilter = btn.dataset.view;

                callback();

            });

        });

    }

    /* ==========================
        Dashboard
    ========================== */

    updateDashboard(tasks) {

        const stats = Utils.calculateStats(tasks);

        document.getElementById("totalTasks").textContent = stats.total;
        document.getElementById("completedTasks").textContent = stats.completed;
        document.getElementById("pendingTasks").textContent = stats.pending;
        document.getElementById("productivity").textContent = stats.productivity + "%";

        this.updateProgress(stats.productivity);
    }

    updateProgress(percent) {

        document.getElementById("progressFill").style.width = percent + "%";
        document.getElementById("progressText").textContent = percent + "%";

    }

    /* ==========================
        Modal
    ========================== */

    openModal() {
        this.modal.classList.add("active");
    }

    closeModal() {
        this.modal.classList.remove("active");
        this.form.reset();
    }

    /* ==========================
        Empty State
    ========================== */

    renderEmptyState() {

        this.taskList.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-list-check"></i>
                <h2>No Tasks Yet</h2>
                <p>Create your first task to get started.</p>
            </div>
        `;

    }

    /* ==========================
        Priority Badge
    ========================== */

    priorityBadge(priority) {
        return `
            <span class="priority ${priority}">
                ${priority.toUpperCase()}
            </span>
        `;
    }

    /* ==========================
        Tags
    ========================== */

    createTags(task) {

        const tags = [];

        if (task.category) {
            tags.push(`
                <span class="tag category">
                    ${Utils.escapeHTML(task.category)}
                </span>
            `);
        }

        if (task.date) {

            const today = new Date().toISOString().split("T")[0];
            const isToday = task.date === today;

            tags.push(`
                <span class="tag date"
                    style="${isToday ? "background:#6366f1;color:white;" : ""}">
                    ${Utils.formatDate(task.date)}
                </span>
            `);
        }

        return tags.join("");
    }

    /* ==========================
        Task Card
    ========================== */

    createTaskCard(task) {

        return `
        <div class="task-card ${task.completed ? "completed" : ""}"
            data-id="${task.id}">

            <div class="task-info">

                <div class="task-title">

                    <h3>${Utils.escapeHTML(task.title)}</h3>

                    ${this.priorityBadge(task.priority)}

                </div>

                <p class="task-description">
                    ${Utils.escapeHTML(task.description || "")}
                </p>

                <div class="task-tags">
                    ${this.createTags(task)}
                </div>

            </div>

            <div class="task-actions">

                <button class="icon-btn" data-action="complete">
                    <i class="fa-solid fa-check"></i>
                </button>

                <button class="icon-btn" data-action="edit">
                    <i class="fa-solid fa-pen"></i>
                </button>

                <button class="icon-btn" data-action="delete">
                    <i class="fa-solid fa-trash"></i>
                </button>

            </div>

        </div>
        `;
    }

    /* ==========================
        Render Tasks
    ========================== */

    renderTasks(tasks) {

        const filtered = this.getFilteredTasks(tasks);

        if (filtered.length === 0) {
            this.renderEmptyState();
            return;
        }

        const sorted = Utils.sortTasks(filtered);

        this.taskList.innerHTML =
            sorted.map(t => this.createTaskCard(t)).join("");
    }

    /* ==========================
        FILTER LOGIC (FIXED)
    ========================== */

    getFilteredTasks(tasks) {

        let result = [...tasks];

        // search
        if (this.searchQuery) {

            const q = this.searchQuery.toLowerCase();

            result = result.filter(t =>
                t.title.toLowerCase().includes(q) ||
                (t.description || "").toLowerCase().includes(q)
            );
        }

        // sidebar filters
        switch (this.currentFilter) {

            case "important":
                result = result.filter(t => t.priority === "high");
                break;

            case "today":
                const today = new Date().toISOString().split("T")[0];
                result = result.filter(t => t.date === today);
                break;

            case "completed":
                result = result.filter(t => t.completed);
                break;

            case "all":
            default:
                break;
        }

        return result;
    }

    /* ==========================
        Edit Form
    ========================== */

    fillForm(task) {

        document.getElementById("taskTitle").value = task.title;
        document.getElementById("taskDescription").value = task.description || "";
        document.getElementById("taskCategory").value = task.category || "";
        document.getElementById("taskPriority").value = task.priority;
        document.getElementById("taskDate").value = task.date || "";
    }

    /* ==========================
        Theme
    ========================== */

    applyTheme(theme) {
        document.body.classList.toggle("dark", theme === "dark");
        document.getElementById("themeToggle").checked = theme === "dark";
    }

    toggleTheme() {
        const dark = document.body.classList.toggle("dark");
        StorageManager.saveTheme(dark ? "dark" : "light");
    }

    /* ==========================
        Refresh
    ========================== */

    refresh(tasks) {
        this.renderTasks(tasks);
        this.updateDashboard(tasks);
    }

    /* ==========================
        Events
    ========================== */

    bindSearch(callback) {

        this.searchInput.addEventListener(
            "input",
            Utils.debounce(e => {
                this.searchQuery = e.target.value;
                callback();
            })
        );
    }

    bindFilter(callback) {

        this.filterSelect.addEventListener("change", e => {
            this.currentFilter = e.target.value;
            callback();
        });
    }

    bindTheme() {

        document.getElementById("themeToggle")
            .addEventListener("change", () => this.toggleTheme());
    }

    bindTaskActions(onComplete, onEdit, onDelete) {

        this.taskList.addEventListener("click", (event) => {

            const btn = event.target.closest("button");
            if (!btn) return;

            const card = event.target.closest(".task-card");
            if (!card) return;

            const id = card.dataset.id;
            const action = btn.dataset.action;

            if (action === "complete") onComplete(id);
            if (action === "edit") onEdit(id);
            if (action === "delete") onDelete(id);
        });
    }

    bindModalControls() {

        document.getElementById("addTaskTop")
            .addEventListener("click", () => this.openModal());

        document.getElementById("floatingAdd")
            .addEventListener("click", () => this.openModal());

        document.getElementById("closeModal")
            .addEventListener("click", () => this.closeModal());

        this.modal.addEventListener("click", e => {
            if (e.target === this.modal) this.closeModal();
        });

        document.addEventListener("keydown", e => {
            if (e.key === "Escape") this.closeModal();
        });
    }

    bindKeyboardShortcuts(onSubmit) {

        document.addEventListener("keydown", e => {

            const isMac = navigator.platform.toUpperCase().includes("MAC");
            const ctrl = isMac ? e.metaKey : e.ctrlKey;

            if (ctrl && e.key === "Enter") onSubmit();

            if (ctrl && e.key.toLowerCase() === "k") {
                e.preventDefault();
                this.searchInput.focus();
            }
        });
    }

    resetForm() {
        this.form.reset();
    }
}