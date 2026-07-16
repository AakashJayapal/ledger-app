import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { TrendingUp, FileWarning, Wallet, Calendar, AlertTriangle, ShieldCheck } from 'lucide-react-native';
import { DashboardViewModel } from '../../viewmodels/DashboardViewModel';
import { DashboardLayoutEngine } from '../../engines/dashboardLayoutEngine';

export default function DashboardScreen() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  
  const userId = 'user-12345';
  const vm = React.useMemo(() => new DashboardViewModel(userId), [userId]);

  const loadData = async () => {
    setLoading(true);
    const dashboardData = await vm.getDashboardData();
    setData(dashboardData);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading || !data) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color="hsl(142.1, 76.2%, 36.3%)" />
        <Text className="text-secondary text-sm mt-3 font-medium">Calculating Ledger metrics...</Text>
      </View>
    );
  }

  // Get layout config from engine
  const layout = DashboardLayoutEngine.getLayout();

  return (
    <ScrollView className="flex-1 bg-background px-4 py-6" showsVerticalScrollIndicator={false}>
      {layout.widgets.map((widget, idx) => {
        switch (widget) {
          case 'todays_brief':
            return (
              <View key={idx} className="mb-6">
                <Text className="text-secondary text-xs uppercase tracking-wider font-semibold">Today's Brief</Text>
                <Text className="text-primary text-2xl font-bold mt-1">Good morning, Aakash</Text>
                <Text className="text-emerald text-sm mt-1 font-medium">All financial engines operating normally.</Text>
              </View>
            );

          case 'financial_health':
            return (
              <View key={idx} className="bg-surface border border-border rounded-2xl p-5 mb-6">
                <View className="flex-row justify-between items-center mb-4">
                  <View className="flex-row items-center">
                    <Wallet size={18} color="hsl(240, 5%, 64.9%)" />
                    <Text className="text-secondary text-sm ml-2 font-medium">Net Worth</Text>
                  </View>
                  <Text className="text-emerald text-xs bg-emerald/10 px-2 py-0.5 rounded-full font-bold">Stable Balance</Text>
                </View>
                <Text className="text-primary text-4xl font-extrabold tracking-tight">€{data.cashBalance.toFixed(2)}</Text>
                <View className="flex-row justify-between mt-4 pt-4 border-t border-border/50">
                  <View>
                    <Text className="text-secondary text-xs">Total Cash Assets</Text>
                    <Text className="text-primary font-bold text-base mt-0.5">€{data.cashBalance.toFixed(2)}</Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-secondary text-xs">Total Liabilities</Text>
                    <Text className="text-destructive font-bold text-base mt-0.5">€0.00</Text>
                  </View>
                </View>
              </View>
            );

          case 'safe_spending':
            return (
              <View key={idx} className="bg-surface border border-border rounded-2xl p-5 mb-6">
                <Text className="text-secondary text-xs uppercase tracking-wider font-semibold mb-2">Safe Spend Limit</Text>
                <View className="flex-row justify-between items-end">
                  <View>
                    <Text className="text-primary text-3xl font-extrabold">€{data.spendAnalysis.safeDiscretionaryLimit.toFixed(2)}</Text>
                    <Text className="text-secondary text-xs mt-1">
                      Remaining discretionary buffer (Daily limit: €{data.spendAnalysis.safeDailyLimit.toFixed(2)})
                    </Text>
                  </View>
                  <View className="w-12 h-12 bg-emerald/10 rounded-full items-center justify-center">
                    <TrendingUp size={24} color="hsl(142.1, 76.2%, 36.3%)" />
                  </View>
                </View>
              </View>
            );

          case 'financial_inbox':
            return (
              <View key={idx} className="bg-surface border border-border rounded-2xl p-5 mb-6 flex-row justify-between items-center">
                <View className="flex-1 pr-4">
                  <Text className="text-secondary text-xs uppercase tracking-wider font-semibold mb-1">Financial Score</Text>
                  <Text className="text-primary text-xl font-bold">Health Score breakdown</Text>
                  <Text className="text-secondary text-xs mt-1">
                    Savings ({data.score.savings}/25) • Consistency ({data.score.consistency}/10)
                  </Text>
                </View>
                <View className="w-20 h-20 rounded-full border-4 border-emerald items-center justify-center bg-emerald/5">
                  <Text className="text-emerald text-2xl font-black">{data.score.total}</Text>
                </View>
              </View>
            );

          case 'upcoming_emis':
            return (
              <View key={idx} className="bg-surface border border-border rounded-2xl p-5 mb-6">
                <Text className="text-secondary text-xs uppercase tracking-wider font-semibold mb-3">Timeline Events Summary</Text>
                <View className="flex-row items-center p-3 bg-amber/10 rounded-xl border border-amber/20 mb-3">
                  <Calendar size={20} color="hsl(37.9, 97.2%, 53.9%)" />
                  <View className="ml-3 flex-1">
                    <Text className="text-primary text-sm font-bold">Upcoming bills schedule</Text>
                    <Text className="text-secondary text-xs mt-0.5">Total upcoming payments: €{data.calendar.upcomingBillsTotal.toFixed(2)}</Text>
                  </View>
                </View>
              </View>
            );

          case 'calendar':
            return (
              <View key={idx} className="bg-surface border border-border rounded-2xl p-5 mb-6">
                <Text className="text-secondary text-xs uppercase tracking-wider font-semibold mb-2">Forecast Engine</Text>
                <Text className="text-primary text-sm font-medium">
                  Emergency reserve coverage: {data.forecast.emergencyFundStatus.currentMonthsSaved} months
                </Text>
                <Text className="text-secondary text-xs mt-1">
                  Target requirement ({data.forecast.emergencyFundStatus.matchesTarget ? 'Satisfied' : 'Pending reserve funding'})
                </Text>
              </View>
            );

          case 'quick_actions':
            return (
              <View key={idx} className="flex-row justify-between mb-10">
                <TouchableOpacity onPress={loadData} className="flex-1 bg-surface border border-border py-3 rounded-xl items-center mr-2">
                  <ShieldCheck size={20} color="hsl(142.1, 76.2%, 36.3%)" />
                  <Text className="text-primary text-xs font-bold mt-1">Sync Ledger</Text>
                </TouchableOpacity>
                <TouchableOpacity className="flex-1 bg-surface border border-border py-3 rounded-xl items-center ml-2">
                  <AlertTriangle size={20} color="hsl(37.9, 97.2%, 53.9%)" />
                  <Text className="text-primary text-xs font-bold mt-1">Audit Alert</Text>
                </TouchableOpacity>
              </View>
            );

          default:
            return null;
        }
      })}
    </ScrollView>
  );
}
