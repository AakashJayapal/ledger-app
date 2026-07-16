import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Lock, Fingerprint } from 'lucide-react-native';
import { SecurityManager } from '../../core/securityManager';

export default function LoginScreen() {
  const router = useRouter();

  const handleUnlock = async () => {
    const success = await SecurityManager.authenticateBiometrics('default-user');
    if (success) {
      router.replace('/(tabs)');
    } else {
      Alert.alert('Authentication Failed', 'Please verify your identity using PIN instead.');
    }
  };

  const handlePinUnlock = () => {
    router.push('/(auth)/pin');
  };


  return (
    <View className="flex-1 bg-background justify-between px-6 py-12">
      {/* Top Section */}
      <View className="items-center mt-16">
        <View className="w-16 h-16 bg-surface border border-border rounded-2xl items-center justify-center mb-6">
          <Text className="text-emerald text-3xl font-extrabold">L</Text>
        </View>
        <Text className="text-primary text-3xl font-bold tracking-tight text-center">
          Ledger AI
        </Text>
        <Text className="text-secondary text-sm mt-2 text-center max-w-xs">
          Your Personal AI Financial Operating System. Secure, offline-first, intelligent.
        </Text>
      </View>

      {/* Middle/Bottom Biometric CTA */}
      <View className="items-center space-y-6 mb-8">
        <TouchableOpacity
          onPress={handleUnlock}
          activeOpacity={0.7}
          className="w-24 h-24 bg-surface border border-border rounded-full items-center justify-center"
        >
          <Fingerprint size={48} color="hsl(142.1, 76.2%, 36.3%)" />
        </TouchableOpacity>
        <Text className="text-secondary text-xs text-center mt-4">
          Tap fingerprint to unlock secure workspace
        </Text>

        <TouchableOpacity
          onPress={handlePinUnlock}
          className="flex-row items-center justify-center py-3 px-6 bg-surface border border-border rounded-xl mt-6"
        >
          <Lock size={16} color="hsl(0, 0%, 98%)" className="mr-2" />
          <Text className="text-primary font-medium text-sm">Enter Secure PIN</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
