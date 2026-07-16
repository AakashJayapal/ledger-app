import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Delete } from 'lucide-react-native';
import { SecurityManager } from '../../core/securityManager';

export default function PinScreen() {
  const router = useRouter();
  const [pin, setPin] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [lockoutSecs, setLockoutSecs] = useState(0);
  const pinLength = 4;

  useEffect(() => {
    let timer: any;
    async function checkLockout() {
      const locked = await SecurityManager.isLockedOut();
      if (locked) {
        setIsLocked(true);
        const remaining = await SecurityManager.getRemainingLockoutSeconds();
        setLockoutSecs(remaining);
        
        timer = setInterval(async () => {
          const currentRemaining = await SecurityManager.getRemainingLockoutSeconds();
          if (currentRemaining <= 0) {
            setIsLocked(false);
            setErrorMsg(null);
            clearInterval(timer);
          } else {
            setLockoutSecs(currentRemaining);
            setErrorMsg(`Too many failed attempts. Locked out for ${currentRemaining}s.`);
          }
        }, 1000);
      }
    }
    checkLockout();
    return () => clearInterval(timer);
  }, []);

  const handleKeyPress = async (num: string) => {
    if (isLocked) return;
    
    if (pin.length < pinLength) {
      const newPin = [...pin, num];
      setPin(newPin);
      
      if (newPin.length === pinLength) {
        const pinString = newPin.join('');
        const success = await SecurityManager.verifyPIN('default-user', pinString);
        
        if (success) {
          setErrorMsg(null);
          router.replace('/(tabs)');
        } else {
          setPin([]);
          const isNowLocked = await SecurityManager.isLockedOut();
          if (isNowLocked) {
            setIsLocked(true);
            const remaining = await SecurityManager.getRemainingLockoutSeconds();
            setLockoutSecs(remaining);
            setErrorMsg(`Too many failed attempts. Locked out for ${remaining}s.`);
          } else {
            setErrorMsg('Incorrect PIN. Please try again.');
          }
        }
      }
    }
  };

  const handleDelete = () => {
    if (isLocked) return;
    if (pin.length > 0) {
      setPin(pin.slice(0, -1));
    }
  };


  return (
    <View className="flex-1 bg-background px-6 py-12 justify-between">
      {/* Top Header bar */}
      <View className="flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()} className="p-2">
          <ChevronLeft size={24} color="hsl(0, 0%, 98%)" />
        </TouchableOpacity>
        <Text className="text-primary font-bold text-lg">Secure Access</Text>
        <View className="w-10" />
      </View>

      {/* PIN dots display */}
      <View className="items-center justify-center my-8">
        <Text className="text-secondary text-sm mb-6">Enter your 4-digit PIN</Text>
        <View className="flex-row space-x-6">
          {Array.from({ length: pinLength }).map((_, idx) => (
            <View
              key={idx}
              className={`w-4 h-4 rounded-full border ${
                pin.length > idx
                  ? 'bg-emerald border-emerald'
                  : 'bg-transparent border-border'
              }`}
            />
          ))}
        </View>
        {errorMsg && (
          <Text className="text-destructive text-xs font-semibold mt-4 text-center">
            {errorMsg}
          </Text>
        )}
      </View>

      {/* Keypad */}
      <View className="px-4">
        {[
          ['1', '2', '3'],
          ['4', '5', '6'],
          ['7', '8', '9'],
        ].map((row, rowIdx) => (
          <View key={rowIdx} className="flex-row justify-between mb-6">
            {row.map((num) => (
              <TouchableOpacity
                key={num}
                onPress={() => handleKeyPress(num)}
                activeOpacity={0.7}
                className="w-20 h-20 bg-surface border border-border rounded-full items-center justify-center"
              >
                <Text className="text-primary text-2xl font-bold">{num}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
        {/* Bottom Row */}
        <View className="flex-row justify-between">
          <View className="w-20" />
          <TouchableOpacity
            onPress={() => handleKeyPress('0')}
            activeOpacity={0.7}
            className="w-20 h-20 bg-surface border border-border rounded-full items-center justify-center"
          >
            <Text className="text-primary text-2xl font-bold">0</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleDelete}
            activeOpacity={0.7}
            className="w-20 h-20 rounded-full items-center justify-center"
          >
            <Delete size={28} color="hsl(346.8, 77.2%, 49.8%)" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
