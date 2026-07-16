export type DashboardWidgetType =
  | 'financial_health'
  | 'todays_brief'
  | 'safe_spending'
  | 'financial_inbox'
  | 'upcoming_salary'
  | 'upcoming_emis'
  | 'calendar'
  | 'recent_timeline'
  | 'quick_actions';

export interface DashboardLayout {
  widgets: DashboardWidgetType[];
}

export class DashboardLayoutEngine {
  /**
   * Generates a structural configuration of widgets representing the Dashboard.
   * Encourages UX thumbreach, readability, and modular order adjustments.
   */
  static getLayout(): DashboardLayout {
    return {
      widgets: [
        'financial_health',
        'todays_brief',
        'safe_spending',
        'financial_inbox',
        'upcoming_salary',
        'upcoming_emis',
        'calendar',
        'recent_timeline',
        'quick_actions',
      ],
    };
  }
}
