/* ==========================================
   TodoMaster Storage Module
========================================== */

const STORAGE_KEY = "todoMaster.tasks";
const THEME_KEY = "todoMaster.theme";

/**
 * Handles all localStorage operations.
 */
class StorageManager {

    /**
     * Get all tasks
     */
    static getTasks() {

        try {

            const data = localStorage.getItem(STORAGE_KEY);

            return data ? JSON.parse(data) : [];

        } catch (error) {

            console.error("Unable to load tasks:", error);

            return [];

        }

    }

    /**
     * Save all tasks
     */
    static saveTasks(tasks) {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(tasks)
        );

    }

    /**
     * Add one task
     */
    static addTask(task) {

        const tasks = this.getTasks();

        tasks.push(task);

        this.saveTasks(tasks);

    }

    /**
     * Update existing task
     */
    static updateTask(id, updatedTask) {

        const tasks = this.getTasks();

        const index = tasks.findIndex(
            task => task.id === id
        );

        if (index === -1) return;

        tasks[index] = updatedTask;

        this.saveTasks(tasks);

    }

    /**
     * Delete task
     */
    static deleteTask(id) {

        const tasks = this.getTasks().filter(
            task => task.id !== id
        );

        this.saveTasks(tasks);

    }

    /**
     * Toggle completion
     */
    static toggleTask(id) {

        const tasks = this.getTasks();

        const task = tasks.find(
            item => item.id === id
        );

        if (!task) return;

        task.completed = !task.completed;

        this.saveTasks(tasks);

    }

    /**
     * Remove all completed tasks
     */
    static clearCompleted() {

        const active = this.getTasks().filter(
            task => !task.completed
        );

        this.saveTasks(active);

    }

    /**
     * Replace all tasks
     */
    static replaceTasks(tasks) {

        this.saveTasks(tasks);

    }

    /**
     * Export JSON
     */
    static exportTasks() {

        return JSON.stringify(
            this.getTasks(),
            null,
            2
        );

    }

    /**
     * Import JSON
     */
    static importTasks(json) {

        try {

            const tasks = JSON.parse(json);

            if (!Array.isArray(tasks))
                throw new Error("Invalid data");

            this.saveTasks(tasks);

            return true;

        } catch {

            return false;

        }

    }

    /**
     * Save theme
     */
    static saveTheme(theme) {

        localStorage.setItem(
            THEME_KEY,
            theme
        );

    }

    /**
     * Get theme
     */
    static getTheme() {

        return localStorage.getItem(THEME_KEY)
            || "light";

    }

}