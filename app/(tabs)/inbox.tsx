import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { InboxViewModel } from '../../viewmodels/InboxViewModel';

interface UIInboxTask {
  id: string;
  title: string;
  type: string;
  status: string;
  amount?: string;
  dueDate: string;
}

export default function InboxScreen() {
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<UIInboxTask[]>([]);
  
  const userId = 'user-12345';
  const vm = React.useMemo(() => new InboxViewModel(userId), [userId]);

  const loadData = async () => {
    setLoading(true);
    const pending = await vm.getPendingTasks();
    const mapped = pending.map(t => ({
      id: t.id,
      title: t.title,
      type: t.type,
      status: t.status,
      amount: t.amount ? `€${Number(t.amount).toFixed(2)}` : undefined,
      dueDate: t.dueDate,
    }));
    setTasks(mapped);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleResolve = async (id: string) => {
    await vm.completeTask(id);
    await loadData();
  };

  if (loading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color="hsl(142.1, 76.2%, 36.3%)" />
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-background px-4 py-6" showsVerticalScrollIndicator={false}>
      {/* Inbox Completion Header */}
      <View className="bg-surface border border-border rounded-2xl p-5 mb-6 items-center flex-row">
        <View className="w-16 h-16 rounded-full border-4 border-emerald/30 border-t-emerald items-center justify-center mr-4">
          <Text className="text-emerald font-extrabold text-lg">
            {tasks.length === 0 ? '100%' : '50%'}
          </Text>
        </View>
        <View className="flex-1">
          <Text className="text-primary font-bold text-lg">Inbox Completion</Text>
          <Text className="text-secondary text-xs mt-0.5">
            {tasks.length} tasks pending to archive this month's ledger.
          </Text>
        </View>
      </View>

      <Text className="text-secondary text-xs uppercase font-semibold mb-3 tracking-widest">
        Pending Verification Tasks
      </Text>

      {tasks.length === 0 ? (
        <View className="bg-surface border border-border rounded-2xl p-8 items-center justify-center">
          <Text className="text-primary text-base font-bold">Financial Inbox Empty</Text>
          <Text className="text-secondary text-xs text-center mt-1">
            Excellent! Your ledger accounts are fully reconciled and up-to-date.
          </Text>
        </View>
      ) : (
        tasks.map((task) => (
          <View
            key={task.id}
            className="border border-border bg-surface rounded-2xl p-4 mb-3 flex-row justify-between items-start"
          >
            <View className="flex-1 pr-3">
              <View className="flex-row items-center mb-1">
                <Text className="text-xs uppercase font-extrabold tracking-wider mr-2 text-destructive">
                  Critical
                </Text>
                <Text className="text-secondary text-xs">{task.dueDate}</Text>
              </View>
              <Text className="text-primary text-base font-bold">{task.title}</Text>
              <Text className="text-secondary text-xs mt-1 leading-relaxed">
                Reconciliation action required. Type: {task.type} {task.amount ? `(${task.amount})` : ''}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => handleResolve(task.id)}
              className="bg-primary py-2 px-3 rounded-xl"
            >
              <Text className="text-background font-bold text-xs">Resolve</Text>
            </TouchableOpacity>
          </View>
        ))
      )}

      <View className="h-8" />
    </ScrollView>
  );
}
