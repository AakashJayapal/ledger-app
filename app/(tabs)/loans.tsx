import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Plus, Sparkles, TrendingDown } from 'lucide-react-native';
import { LoanViewModel } from '../../viewmodels/LoanViewModel';
import { RepaymentComparison } from '../../engines/debtEngine';

export default function LoansScreen() {
  const [loading, setLoading] = useState(true);
  const [analysis, setAnalysis] = useState<RepaymentComparison | null>(null);
  
  const userId = 'user-12345';
  const vm = React.useMemo(() => new LoanViewModel(userId), [userId]);

  const loadData = async () => {
    setLoading(true);
    const result = await vm.getLoanAnalysis(500); // simulate extra payment of 500
    setAnalysis(result);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading || !analysis) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color="hsl(142.1, 76.2%, 36.3%)" />
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-background px-4 py-6" showsVerticalScrollIndicator={false}>
      {/* Header with quick action */}
      <View className="mb-6 flex-row justify-between items-center">
        <View>
          <Text className="text-secondary text-xs uppercase tracking-wider font-semibold">Liabilities Engine</Text>
          <Text className="text-primary text-2xl font-bold mt-1">Active Loans</Text>
        </View>
        <TouchableOpacity className="flex-row items-center bg-surface border border-border px-4 py-2.5 rounded-xl">
          <Plus size={16} color="hsl(0, 0%, 98%)" className="mr-1" />
          <Text className="text-primary font-bold text-xs">New Loan</Text>
        </TouchableOpacity>
      </View>

      {/* Aggregate Debt Progress */}
      <View className="bg-surface border border-border rounded-2xl p-5 mb-6">
        <Text className="text-secondary text-xs font-semibold uppercase tracking-wider mb-2">Debt Repayments Summary</Text>
        <Text className="text-primary text-3xl font-extrabold">
          €{(analysis.snowball.payoffTimeline[0]?.totalRemainingDebt || 0).toFixed(2)}
        </Text>
        <Text className="text-secondary text-xs mt-1">Total outstanding portfolio liabilities</Text>
      </View>

      {/* Repayments breakdown comparison */}
      <View className="bg-surface border border-border rounded-2xl p-5 mb-6">
        <Text className="text-secondary text-xs font-semibold uppercase tracking-wider mb-3">Payoff Strategy Comparison</Text>
        <View className="flex-row justify-between mb-4 pb-4 border-b border-border/50">
          <View>
            <Text className="text-secondary text-xs">Snowball Strategy</Text>
            <Text className="text-primary font-bold mt-0.5">{analysis.snowball.monthsToPayoff} months</Text>
            <Text className="text-secondary text-xs mt-0.5">Interest: €{analysis.snowball.totalInterestPaid.toFixed(2)}</Text>
          </View>
          <View className="items-end">
            <Text className="text-secondary text-xs">Avalanche Strategy</Text>
            <Text className="text-primary font-bold mt-0.5 text-emerald">{analysis.avalanche.monthsToPayoff} months</Text>
            <Text className="text-secondary text-xs mt-0.5">Interest: €{analysis.avalanche.totalInterestPaid.toFixed(2)}</Text>
          </View>
        </View>
        <View className="flex-row items-center justify-between">
          <Text className="text-secondary text-xs font-medium">Interest saved under Avalanche:</Text>
          <Text className="text-emerald font-extrabold text-sm">€{analysis.interestSaved.toFixed(2)}</Text>
        </View>
      </View>

      {/* AI optimizer suggestion card */}
      <View className="bg-emerald/5 border border-emerald/10 rounded-2xl p-5 mb-10">
        <View className="flex-row items-center mb-3">
          <Sparkles size={18} color="hsl(142.1, 76.2%, 36.3%)" />
          <Text className="text-emerald text-sm font-bold ml-2">AI Debt Optimizer</Text>
        </View>
        <Text className="text-primary text-sm font-bold">Prioritize high-interest loans first</Text>
        <Text className="text-secondary text-xs mt-1 leading-relaxed">
          Sorting repayment priorities by highest APR (Avalanche) gets you debt-free {analysis.monthsDifference} months sooner and reduces overall interest payouts.
        </Text>
      </View>
    </ScrollView>
  );
}
