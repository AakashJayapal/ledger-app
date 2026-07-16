export interface QueuedNotification {
  id: string;
  taskId: string;
  title: string;
  body: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  scheduledTime: string;
}

class NotificationQueue {
  private queue: QueuedNotification[] = [];

  /**
   * Enqueues a notification, checking for duplicate tasks to avoid spamming the user.
   */
  enqueue(notification: QueuedNotification): void {
    const exists = this.queue.some((n) => n.taskId === notification.taskId);
    if (exists) {
      // Update existing notification contents rather than duplicating
      this.queue = this.queue.map((n) => (n.taskId === notification.taskId ? notification : n));
    } else {
      this.queue.push(notification);
    }
    this.processQueue();
  }

  /**
   * Processes, prioritizes, and schedules notifications via the NotificationProvider.
   */
  private processQueue(): void {
    // Sort queue by priority: critical -> high -> medium -> low
    const priorityWeight = { critical: 4, high: 3, medium: 2, low: 1 };
    this.queue.sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);

    console.log(`[NotificationQueue] Refreshed queue. Total pending: ${this.queue.length}`);
  }

  getPending(): QueuedNotification[] {
    return this.queue;
  }

  /**
   * Removes scheduled notification if user completes the target checklist task.
   */
  removeTask(taskId: string): void {
    this.queue = this.queue.filter((n) => n.taskId !== taskId);
    console.log(`[NotificationQueue] Removed task ${taskId}. Queue size: ${this.queue.length}`);
  }
}

export const FinancialNotificationQueue = new NotificationQueue();
