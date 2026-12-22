import { useRef, useState, type ComponentRef } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePreferences } from '../context/PreferencesContext';
import {
  MASCOT_CONFIG,
  MASCOT_QUICK_PROMPTS,
} from '../logic/mascot/mascotConfig';
import type { ChatMessage, MascotMood } from '../logic/mascot/mascotTypes';
import { getMascotStyles } from '../styles/mascot.styles';
import { AppIcon } from './AppIcon';
import { MascotAvatar } from './MascotAvatar';
import { MascotDraftCard } from './MascotDraftCard';

type MascotChatSheetProps = {
  visible: boolean;
  mood: MascotMood;
  messages: ChatMessage[];
  busy: boolean;
  onClose: () => void;
  onSend: (text: string) => void;
  onConfirmDraft: (messageId: string) => void;
  onCancelDraft: (messageId: string) => void;
  onClear: () => void;
};

export function MascotChatSheet({
  visible,
  mood,
  messages,
  busy,
  onClose,
  onSend,
  onConfirmDraft,
  onCancelDraft,
  onClear,
}: MascotChatSheetProps) {
  const { palette, preferences } = usePreferences();
  const insets = useSafeAreaInsets();
  const styles = getMascotStyles(palette, preferences.largeText, insets.bottom);
  const [input, setInput] = useState('');
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const handleSend = () => {
    const text = input.trim();
    if (!text || busy) return;
    setInput('');
    onSend(text);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType={preferences.reduceMotion ? 'none' : 'slide'}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.avatarCircle}>
                <MascotAvatar mood={mood} size={32} />
              </View>
              <View>
                <Text style={styles.headerTitle}>{MASCOT_CONFIG.name}</Text>
                <Text style={styles.headerSubtitle}>
                  {MASCOT_CONFIG.subtitle}
                </Text>
              </View>
            </View>
            <View style={styles.headerActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear chat"
                onPress={onClear}
                style={styles.iconBtn}
              >
                <AppIcon name="trash" size={16} color={palette.muted} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close assistant"
                onPress={onClose}
                style={styles.iconBtn}
              >
                <AppIcon name="x" size={18} color={palette.text} />
              </Pressable>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            {MASCOT_QUICK_PROMPTS.map((prompt) => (
              <Pressable
                key={prompt}
                accessibilityRole="button"
                onPress={() => onSend(prompt)}
                style={styles.chip}
              >
                <Text style={styles.chipText}>{prompt}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <ScrollView
            ref={scrollRef}
            contentContainerStyle={styles.messagesWrap}
            onContentSizeChange={() =>
              scrollRef.current?.scrollToEnd({ animated: !preferences.reduceMotion })
            }
          >
            {messages.map((message) => {
              const isUser = message.role === 'user';
              return (
                <View
                  key={message.id}
                  style={[
                    styles.bubbleRow,
                    isUser ? styles.bubbleRowUser : styles.bubbleRowAssistant,
                  ]}
                >
                  <View style={{ maxWidth: '100%', alignItems: isUser ? 'flex-end' : 'flex-start' }}>
                    <View
                      style={[
                        styles.bubble,
                        isUser ? styles.bubbleUser : styles.bubbleAssistant,
                      ]}
                    >
                      <Text
                        style={
                          isUser
                            ? styles.bubbleTextUser
                            : styles.bubbleTextAssistant
                        }
                      >
                        {message.text}
                      </Text>
                    </View>
                    {message.draft && message.draftStatus ? (
                      <MascotDraftCard
                        draft={message.draft}
                        status={message.draftStatus}
                        errorText={message.errorText}
                        disabled={busy}
                        onConfirm={() => onConfirmDraft(message.id)}
                        onCancel={() => onCancelDraft(message.id)}
                      />
                    ) : null}
                  </View>
                </View>
              );
            })}
          </ScrollView>

          <View style={styles.composer}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder={MASCOT_CONFIG.inputPlaceholder}
              placeholderTextColor={palette.muted}
              style={styles.input}
              returnKeyType="send"
              onSubmitEditing={handleSend}
              editable={!busy}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Send message"
              onPress={handleSend}
              disabled={!input.trim() || busy}
              style={[
                styles.sendBtn,
                (!input.trim() || busy) && styles.sendBtnDisabled,
              ]}
            >
              <Text style={styles.sendBtnText}>Send</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
