import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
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
  getMascotImageForMood,
  MASCOT_CONFIG,
  type MascotQuickAction,
} from '../logic/mascot/mascotConfig';
import type { ChatMessage, MascotMood } from '../logic/mascot/mascotTypes';
import { getMascotStyles } from '../styles/mascot.styles';
import { AppIcon } from './AppIcon';
import { MascotDraftCard } from './MascotDraftCard';
import { MascotWelcome } from './MascotWelcome';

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

const screenHeight = Dimensions.get('window').height;
const dismissDistance = 110;
const dismissVelocity = 0.65;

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
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [sheetOffset] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (visible) {
      sheetOffset.setValue(0);
    }
  }, [sheetOffset, visible]);

  const snapBack = useCallback(() => {
    Animated.spring(sheetOffset, {
      toValue: 0,
      damping: 24,
      stiffness: 280,
      mass: 0.82,
      useNativeDriver: true,
      isInteraction: false,
    }).start();
  }, [sheetOffset]);

  const dragResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponderCapture: (_, g) =>
          Math.abs(g.dy) > 4 && Math.abs(g.dy) > Math.abs(g.dx),
        onMoveShouldSetPanResponder: (_, g) =>
          Math.abs(g.dy) > 4 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderGrant: () => sheetOffset.stopAnimation(),
        onPanResponderMove: (_, g) =>
          sheetOffset.setValue(g.dy < 0 ? g.dy * 0.16 : g.dy),
        onPanResponderRelease: (_, g) => {
          if (g.dy > dismissDistance || g.vy > dismissVelocity) {
            if (preferences.reduceMotion) {
              onClose();
              return;
            }
            Animated.timing(sheetOffset, {
              toValue: screenHeight,
              duration: 200,
              useNativeDriver: true,
              isInteraction: false,
            }).start(onClose);
            return;
          }
          snapBack();
        },
        onPanResponderTerminate: snapBack,
      }),
    [onClose, preferences.reduceMotion, sheetOffset, snapBack],
  );

  const hasConversation = messages.some((m) => m.role === 'user');
  const canSend = Boolean(input.trim()) && !busy;

  const handleSend = () => {
    const text = input.trim();
    if (!text || busy) return;
    setInput('');
    onSend(text);
  };

  const handleQuickAction = (action: MascotQuickAction) => {
    if (action.mode === 'send') {
      onSend(action.prompt);
      return;
    }
    setInput(action.prompt);
    inputRef.current?.focus();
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
        <Animated.View
          style={[styles.sheet, { transform: [{ translateY: sheetOffset }] }]}
        >
          <View collapsable={false} {...dragResponder.panHandlers}>
            <View
              accessibilityRole="adjustable"
              accessibilityLabel="Chat sheet handle"
              accessibilityHint="Drag down to close the Muni chat"
              style={styles.handleWrap}
            >
              <View style={styles.handle} />
            </View>

            <View style={styles.header}>
              <View style={styles.headerLeft}>
                <Text style={styles.headerTitle}>{MASCOT_CONFIG.name}</Text>
                <View style={styles.statusPill}>
                  <Text style={styles.statusPillText}>{MASCOT_CONFIG.statusLabel}</Text>
                </View>
              </View>
              <View style={styles.headerActions}>
                {hasConversation ? (
                  <Pressable accessibilityRole="button" accessibilityLabel="Clear chat" onPress={onClear} style={styles.iconBtn}>
                    <AppIcon name="trash" size={16} color={palette.muted} />
                  </Pressable>
                ) : null}
                <Pressable accessibilityRole="button" accessibilityLabel="Close assistant" onPress={onClose} style={styles.iconBtn}>
                  <AppIcon name="x" size={18} color={palette.text} />
                </Pressable>
              </View>
            </View>
          </View>

          <ScrollView
            ref={scrollRef}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={
              hasConversation ? styles.messagesWrap : { flexGrow: 1 }
            }
            onContentSizeChange={() => {
              if (hasConversation) {
                scrollRef.current?.scrollToEnd({
                  animated: !preferences.reduceMotion,
                });
              }
            }}
          >
            {!hasConversation ? (
              visible && <MascotWelcome onSelectAction={handleQuickAction} />
            ) : (
              messages
                .filter((m) => m.id !== 'mascot-greeting')
                .map((message) => {
                  const isUser = message.role === 'user';
                  return (
                    <View
                      key={message.id}
                      style={[
                        styles.bubbleRow,
                        isUser ? styles.bubbleRowUser : styles.bubbleRowAssistant,
                      ]}
                    >
                      {!isUser ? (
                        <Image
                          source={getMascotImageForMood(message.mood ?? mood)}
                          resizeMode="contain"
                          style={styles.bubbleAvatar}
                        />
                      ) : null}
                      <View
                        style={[
                          styles.bubbleColumn,
                          isUser
                            ? styles.bubbleColumnUser
                            : styles.bubbleColumnAssistant,
                        ]}
                      >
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
                })
            )}
          </ScrollView>

          <View style={styles.composerOuter}>
            <View style={styles.composerPill}>
              <TextInput
                ref={inputRef}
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
                disabled={!canSend}
                style={[
                  styles.sendCircle,
                  {
                    backgroundColor: canSend ? palette.primary : palette.border,
                  },
                ]}
              >
                <AppIcon
                  name="arrow-up"
                  size={18}
                  color={canSend ? palette.primaryText : palette.muted}
                  strokeWidth={2.2}
                />
              </Pressable>
            </View>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
