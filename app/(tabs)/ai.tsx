import React, { useState } from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Send, Sparkles, AlertTriangle } from 'lucide-react-native';
import { AIViewModel, ChatMessage } from '../../viewmodels/AIViewModel';

export default function AiScreen() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init',
      sender: 'ai',
      text: 'Good day. I am your AI Financial Copilot. I analyze your compiled statement trends, payslips, assets, and active loans to answer queries or review budget compliance. How can I assist you today?',
    },
  ]);

  const userId = 'user-12345';
  const vm = React.useMemo(() => new AIViewModel(userId), [userId]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    setInput('');
    setLoading(true);

    // Call viewmodel to send user prompt and get standardized response
    await vm.sendMessage(input);
    
    // Sync local message list representation
    setMessages([...vm.getMessages()]);
    setLoading(false);
  };

  return (
    <View className="flex-1 bg-background">
      {/* Messages Feed */}
      <ScrollView className="flex-1 px-4 py-6" contentContainerStyle={{ paddingBottom: 24 }}>
        {messages.map((msg) => (
          <View key={msg.id} className="mb-4">
            <View
              className={`max-w-[85%] rounded-2xl p-4 ${
                msg.sender === 'user'
                  ? 'bg-emerald self-end rounded-tr-none'
                  : 'bg-surface border border-border self-start rounded-tl-none'
              }`}
            >
              <View className="flex-row items-center mb-1">
                {msg.sender === 'ai' && (
                  <View className="mr-1.5">
                    <Sparkles size={12} color="hsl(142.1, 76.2%, 36.3%)" />
                  </View>
                )}
                <Text className={`text-xs font-semibold ${msg.sender === 'user' ? 'text-background/80' : 'text-secondary'}`}>
                  {msg.sender === 'user' ? 'You' : 'AI CFO'}
                </Text>
              </View>
              <Text className={`text-sm leading-relaxed ${msg.sender === 'user' ? 'text-background font-medium' : 'text-primary'}`}>
                {msg.text}
              </Text>
            </View>

            {/* If response has warning details, render warnings list under assistant bubble */}
            {msg.responseDetails && msg.responseDetails.warnings.length > 0 && (
              <View className="mt-2 ml-4 mr-10 bg-destructive/10 border border-destructive/20 rounded-xl p-3 flex-row items-start">
                <AlertTriangle size={16} color="hsl(346.8, 77.2%, 49.8%)" className="mt-0.5" />
                <View className="ml-2 flex-1">
                  {msg.responseDetails.warnings.map((w, wIdx) => (
                    <Text key={wIdx} className="text-destructive font-bold text-xs">
                      Warning: {w.title} - {w.description}
                    </Text>
                  ))}
                </View>
              </View>
            )}
          </View>
        ))}
        {loading && (
          <View className="bg-surface border border-border rounded-2xl p-3 self-start mb-4">
            <ActivityIndicator size="small" color="hsl(142.1, 76.2%, 36.3%)" />
          </View>
        )}
      </ScrollView>

      {/* Input Bar */}
      <View className="p-4 bg-surface border-t border-border flex-row items-center">
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Ask AI CFO (e.g. daily brief, debt payoff)"
          placeholderTextColor="hsl(240, 5%, 64.9%)"
          className="flex-1 bg-background border border-border rounded-xl px-4 py-3 text-primary text-sm mr-3"
        />
        <TouchableOpacity
          onPress={handleSend}
          disabled={loading}
          className="w-12 h-12 bg-emerald rounded-xl items-center justify-center"
        >
          <Send size={18} color="hsl(240, 10%, 3.9%)" />
        </TouchableOpacity>
      </View>
    </View>
  );
}
