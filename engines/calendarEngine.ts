export interface CalendarEvent {
  id: string;
  title: string;
  type: 'salary' | 'emi' | 'bill' | 'insurance' | 'investment' | 'renewal' | 'reminder' | 'task';
  date: string; // ISO Date YYYY-MM-DD
  amount?: number;
  isCompleted: boolean;
}

export interface UnifiedTimeline {
  events: CalendarEvent[];
  upcomingBillsTotal: number;
  upcomingIncomeTotal: number;
}

export class CalendarEngine {
  /**
   * Aggregates various financial events into a single unified chronological timeline.
   */
  static compileTimeline(eventsList: CalendarEvent[]): UnifiedTimeline {
    // Sort events chronologically (earliest first)
    const sortedEvents = [...eventsList].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    let upcomingBillsTotal = 0;
    let upcomingIncomeTotal = 0;

    for (const event of sortedEvents) {
      if (!event.isCompleted && event.amount) {
        if (event.type === 'salary') {
          upcomingIncomeTotal += event.amount;
        } else {
          upcomingBillsTotal += event.amount;
        }
      }
    }

    return {
      events: sortedEvents,
      upcomingBillsTotal: Number(upcomingBillsTotal.toFixed(2)),
      upcomingIncomeTotal: Number(upcomingIncomeTotal.toFixed(2)),
    };
  }
}
