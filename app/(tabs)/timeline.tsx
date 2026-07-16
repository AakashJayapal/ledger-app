import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, ActivityIndicator } from 'react-native';
import { GitCommit } from 'lucide-react-native';
import { TimelineViewModel } from '../../viewmodels/TimelineViewModel';

interface UITransactionEvent {
  id: string;
  category: string;
  title: string;
  description: string;
  date: string;
  amountText: string;
  isExpense: boolean;
}

export default function TimelineScreen() {
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<UITransactionEvent[]>([]);
  
  const userId = 'user-12345';
  const vm = React.useMemo(() => new TimelineViewModel(userId), [userId]);

  const loadData = async () => {
    setLoading(true);
    const txs = await vm.getTransactionsTimeline();
    const mapped = txs.map(t => {
      const isExpense = Number(t.amount) > 0;
      return {
        id: t.id,
        category: t.category,
        title: `${t.category} Transaction`,
        description: t.isRecurring ? 'Recurring item • Cleared' : 'Standard item • Cleared',
        date: t.date,
        amountText: `${isExpense ? '-' : '+'}€${Math.abs(Number(t.amount)).toFixed(2)}`,
        isExpense,
      };
    });
    setEvents(mapped);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color="hsl(142.1, 76.2%, 36.3%)" />
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-background px-4 py-6" showsVerticalScrollIndicator={false}>
      {/* Title */}
      <View className="mb-6">
        <Text className="text-secondary text-xs uppercase tracking-wider font-semibold">Ledger Commit History</Text>
        <Text className="text-primary text-2xl font-bold mt-1">Financial Timeline</Text>
      </View>

      {events.length === 0 ? (
        <View className="bg-surface border border-border rounded-2xl p-8 items-center justify-center">
          <Text className="text-primary text-base font-bold">No Transactions Logged</Text>
          <Text className="text-secondary text-xs text-center mt-1">
            Upload document statement receipts to see chronological ledger streams.
          </Text>
        </View>
      ) : (
        /* Timeline nodes */
        <View className="ml-4 pl-4 border-l border-border space-y-6">
          {events.map((event) => (
            <View key={event.id} className="relative">
              {/* Dot Node Indicator */}
              <View className="absolute -left-8 top-1 w-8 h-8 rounded-full bg-surface border border-border items-center justify-center">
                <GitCommit size={16} color="hsl(0, 0%, 98%)" />
              </View>

              {/* Content card */}
              <View className="bg-surface border border-border rounded-2xl p-4 ml-2">
                <View className="flex-row justify-between items-start">
                  <View className="flex-1 pr-2">
                    <Text className="text-secondary text-xs font-semibold">{event.date}</Text>
                    <Text className="text-primary text-base font-bold mt-1">{event.title}</Text>
                    <Text className="text-secondary text-xs mt-1 leading-relaxed">{event.description}</Text>
                  </View>
                  <Text className={`text-base font-extrabold ${event.isExpense ? 'text-destructive' : 'text-emerald'}`}>
                    {event.amountText}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}
      <View className="h-12" />
    </ScrollView>
  );
}
