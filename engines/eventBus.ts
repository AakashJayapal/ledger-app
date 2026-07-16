export interface FinancialEvent {
  type: string;
  userId: string;
  payload: Record<string, any>;
  timestamp: string;
}

export type FinancialEventCallback = (event: FinancialEvent) => void | Promise<void>;

class EventBus {
  private listeners: Map<string, FinancialEventCallback[]> = new Map();

  subscribe(type: string, callback: FinancialEventCallback): () => void {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, []);
    }
    this.listeners.get(type)!.push(callback);
    return () => this.unsubscribe(type, callback);
  }

  unsubscribe(type: string, callback: FinancialEventCallback): void {
    const list = this.listeners.get(type);
    if (list) {
      this.listeners.set(type, list.filter(cb => cb !== callback));
    }
  }

  async publish(event: FinancialEvent): Promise<void> {
    const list = this.listeners.get(event.type) || [];
    const catchAll = this.listeners.get('*') || [];
    const allCallbacks = [...list, ...catchAll];

    await Promise.all(
      allCallbacks.map(async (callback) => {
        try {
          await callback(event);
        } catch (err) {
          console.error(`Error in EventBus listener for event ${event.type}:`, err);
        }
      })
    );
  }
}

export const FinancialEventBus = new EventBus();
