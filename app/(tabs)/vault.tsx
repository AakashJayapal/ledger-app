import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { ShieldCheck, FileText, Landmark, FileSignature, Upload } from 'lucide-react-native';
import { VaultViewModel } from '../../viewmodels/VaultViewModel';

interface UICategory {
  title: string;
  count: number;
  icon: any;
  color: string;
}

export default function VaultScreen() {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<UICategory[]>([]);
  
  const userId = 'user-12345';
  const vm = React.useMemo(() => new VaultViewModel(userId), [userId]);

  const loadData = async () => {
    setLoading(true);
    const docs = await vm.getEncryptedDocuments();
    
    // Categorize documents based on tags or simple file names
    const statementCount = docs.filter(d => d.name.toLowerCase().includes('statement')).length;
    const payslipCount = docs.filter(d => d.name.toLowerCase().includes('payslip')).length;
    const loanCount = docs.filter(d => d.name.toLowerCase().includes('loan')).length;
    const otherCount = docs.length - statementCount - payslipCount - loanCount;

    const folderList: UICategory[] = [
      { title: 'Bank Statements', count: statementCount, icon: Landmark, color: 'text-emerald' },
      { title: 'Payslips', count: payslipCount, icon: FileText, color: 'text-primary' },
      { title: 'Loan Agreements', count: loanCount, icon: FileSignature, color: 'text-amber' },
      { title: 'Insurance Policies', count: otherCount, icon: ShieldCheck, color: 'text-secondary' },
    ];

    setCategories(folderList);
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
      <View className="mb-6 flex-row justify-between items-center">
        <View>
          <Text className="text-secondary text-xs uppercase tracking-wider font-semibold">Zero-Knowledge Storage</Text>
          <Text className="text-primary text-2xl font-bold mt-1">Document Vault</Text>
        </View>
        <TouchableOpacity className="w-12 h-12 bg-emerald/10 border border-emerald/20 rounded-full items-center justify-center">
          <Upload size={20} color="hsl(142.1, 76.2%, 36.3%)" />
        </TouchableOpacity>
      </View>

      {/* Grid of Vault Folders */}
      <View className="space-y-4">
        {categories.map((cat, idx) => {
          const IconComponent = cat.icon;
          return (
            <TouchableOpacity
              key={idx}
              activeOpacity={0.7}
              className="bg-surface border border-border rounded-2xl p-5 flex-row justify-between items-center"
            >
              <View className="flex-row items-center">
                <View className="w-12 h-12 bg-background border border-border rounded-xl items-center justify-center mr-4">
                  <IconComponent size={24} className={cat.color} />
                </View>
                <View>
                  <Text className="text-primary text-base font-bold">{cat.title}</Text>
                  <Text className="text-secondary text-xs mt-0.5">{cat.count} files encrypted</Text>
                </View>
              </View>
              <Text className="text-secondary font-bold text-lg">&gt;</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <View className="h-8" />
    </ScrollView>
  );
}
