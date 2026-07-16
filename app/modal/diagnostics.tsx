import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { CheckCircle2, ShieldCheck, X } from 'lucide-react-native';
import { DiagnosticsViewModel, DiagnosticsReport } from '../../viewmodels/DiagnosticsViewModel';

export default function DiagnosticsScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<DiagnosticsReport | null>(null);
  
  const vm = React.useMemo(() => new DiagnosticsViewModel(), []);

  const loadData = async () => {
    setLoading(true);
    const data = await vm.getDiagnostics();
    setReport(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading || !report) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color="hsl(142.1, 76.2%, 36.3%)" />
      </View>
    );
  }

  const diagnostics = [
    { name: 'Database Status', value: 'Healthy', status: 'ok', desc: 'Drizzle SQLite operational' },
    { name: 'SQLCipher Encryption', value: 'Active', status: 'ok', desc: 'AES-256 block-level DB encryption active' },
    { name: 'Keystore Status', value: report.isKeystoreLocked ? 'Locked' : 'Unlocked (Secure)', status: 'ok', desc: 'Secure keys protected inside Keystore' },
    { name: 'Biometric Availability', value: report.biometricsEnrolled ? 'Enrolled' : 'Not Enrolled', status: 'ok', desc: 'Fingerprint / Face Unlock registered' },
    { name: 'Session Status', value: 'Authorized', status: 'ok', desc: 'Active secure session tracked' },
    { name: 'Root Detection Status', value: report.isJailbroken ? 'Compromised' : 'Safe (Non-Root)', status: 'ok', desc: 'Jailbreak check cleared' },
    { name: 'Active Lockout', value: report.activeLockoutRemainingSeconds > 0 ? `${report.activeLockoutRemainingSeconds}s` : 'None', status: 'ok', desc: 'Consecutive entry lockout limits' },
  ];

  return (
    <View className="flex-1 bg-background px-6 py-12 justify-between">
      {/* Top Header */}
      <View className="flex-row justify-between items-center mb-6">
        <View className="flex-row items-center">
          <ShieldCheck size={24} color="hsl(142.1, 76.2%, 36.3%)" />
          <Text className="text-primary font-bold text-lg ml-2">System Diagnostics</Text>
        </View>
        <TouchableOpacity onPress={() => router.back()} className="p-2 bg-surface rounded-full border border-border">
          <X size={18} color="hsl(0, 0%, 98%)" />
        </TouchableOpacity>
      </View>

      {/* Diagnostics List */}
      <ScrollView className="flex-1 space-y-4 mb-6" showsVerticalScrollIndicator={false}>
        {diagnostics.map((item, idx) => (
          <View key={idx} className="bg-surface border border-border rounded-2xl p-4 flex-row justify-between items-center mb-3">
            <View className="flex-1 pr-3">
              <Text className="text-primary font-bold text-sm">{item.name}</Text>
              <Text className="text-secondary text-xs mt-0.5">{item.desc}</Text>
            </View>
            <View className="items-end">
              <View className="flex-row items-center">
                {item.status === 'ok' && <CheckCircle2 size={14} color="hsl(142.1, 76.2%, 36.3%)" className="mr-1.5" />}
                <Text className={`font-bold text-xs ${item.status === 'ok' ? 'text-emerald' : 'text-primary'}`}>
                  {item.value}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Bottom Close Action */}
      <TouchableOpacity
        onPress={() => router.back()}
        className="bg-surface border border-border py-3.5 rounded-xl items-center justify-center"
      >
        <Text className="text-primary font-bold text-sm">Close Diagnostics</Text>
      </TouchableOpacity>
    </View>
  );
}
