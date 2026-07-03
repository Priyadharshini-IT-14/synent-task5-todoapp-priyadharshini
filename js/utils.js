/* ==========================================
   TodoMaster Utility Module
========================================== */

class Utils {

    /**
     * Generate unique ID
     */
    static generateId() {

        if (window.crypto?.randomUUID) {
            return crypto.randomUUID();
        }

        return (
            Date.now().toString(36) +
            Math.random().toString(36).slice(2)
        );

    }

    /**
     * Format date
     */
    static formatDate(date) {

        if (!date) return "No due date";

        return new Date(date).toLocaleDateString(
            undefined,
            {
                year: "numeric",
                month: "short",
                day: "numeric"
            }
        );

    }

    /**
     * Check overdue
     */
    static isOverdue(date) {

        if (!date) return false;

        const today = new Date();
        today.setHours(0,0,0,0);

        return (
            new Date(date) < today
        );

    }

    /**
     * Escape HTML
     */
    static escapeHTML(text) {

        const div = document.createElement("div");

        div.textContent = text;

        return div.innerHTML;

    }

    /**
     * Debounce
     */
    static debounce(callback, delay = 300) {

        let timer;

        return (...args) => {

            clearTimeout(timer);

            timer = setTimeout(() => {

                callback(...args);

            }, delay);

        };

    }

    /**
     * Toast Notification
     */
    static showToast(message, type = "success") {

        const container =
            document.getElementById("toastContainer");

        if (!container) return;

        const toast =
            document.createElement("div");

        toast.className = `toast ${type}`;

        toast.textContent = message;

        container.appendChild(toast);

        setTimeout(() => {

            toast.style.opacity = "0";

            toast.style.transform =
                "translateX(50px)";

        }, 2500);

        setTimeout(() => {

            toast.remove();

        }, 3000);

    }

    /**
     * Statistics
     */
    static calculateStats(tasks) {

        const total = tasks.length;

        const completed =
            tasks.filter(
                task => task.completed
            ).length;

        const pending =
            total - completed;

        const productivity =
            total === 0
                ? 0
                : Math.round(
                    completed / total * 100
                );

        return {

            total,
            completed,
            pending,
            productivity

        };

    }

    /**
     * Sort Tasks
     */
    static sortTasks(tasks) {

        const priorityOrder = {

            high: 1,
            medium: 2,
            low: 3

        };

        return [...tasks].sort((a,b)=>{

            if (a.completed !== b.completed) {

                return a.completed - b.completed;

            }

            return (
                priorityOrder[a.priority] -
                priorityOrder[b.priority]
            );

        });

    }

    /**
     * Download JSON
     */
    static download(filename, content) {

        const blob =
            new Blob(
                [content],
                {
                    type:"application/json"
                }
            );

        const url =
            URL.createObjectURL(blob);

        const link =
            document.createElement("a");

        link.href = url;

        link.download = filename;

        link.click();

        URL.revokeObjectURL(url);

    }

    /**
     * Read File
     */
    static readFile(file) {

        return new Promise((resolve,reject)=>{

            const reader =
                new FileReader();

            reader.onload =
                () => resolve(reader.result);

            reader.onerror =
                reject;

            reader.readAsText(file);

        });

    }

}