type EventCallback = (data?: any) => void;

export class FinancialEventBus {
  private static listeners = new Map<string, Set<EventCallback>>();

  /**
   * Subscribes to a broadcast channel on the FinancialEventBus.
   * Returns a cleanup unsubscribe callback function.
   */
  static subscribe(event: string, callback: EventCallback): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);

    return () => {
      const set = this.listeners.get(event);
      if (set) {
        set.delete(callback);
        if (set.size === 0) {
          this.listeners.delete(event);
        }
      }
    };
  }

  /**
   * Publishes an event payload to all active channel subscribers.
   */
  static publish(event: string, data?: any): void {
    const set = this.listeners.get(event);
    if (set) {
      set.forEach((callback) => {
        try {
          callback(data);
        } catch (err) {
          console.error(`[FinancialEventBus] Callback error on event: ${event}`, err);
        }
      });
    }
  }
}
