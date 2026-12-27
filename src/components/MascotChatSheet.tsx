import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  Keyboard,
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
import {
  MUNI_QUERY_GUIDE,
  type MuniQueryCategoryId,
  type MuniQueryExample,
} from '../logic/mascot/muniQueryGuide';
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
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<'all' | MuniQueryCategoryId>('all');
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [sheetOffset] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (visible) sheetOffset.setValue(0);
  }, [sheetOffset, visible]);

  const handleClose = useCallback(() => {
    setGuideOpen(false);
    onClose();
  }, [onClose]);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, () => {
      setKeyboardOpen(true);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 60);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardOpen(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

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
              handleClose();
              return;
            }
            Animated.timing(sheetOffset, {
              toValue: screenHeight,
              duration: 200,
              useNativeDriver: true,
              isInteraction: false,
            }).start(handleClose);
            return;
          }
          snapBack();
        },
        onPanResponderTerminate: snapBack,
      }),
    [handleClose, preferences.reduceMotion, sheetOffset, snapBack],
  );

  const hasConversation = messages.some((m) => m.role === 'user');
  const canSend = Boolean(input.trim()) && !busy;

  const visibleGuideCategories = useMemo(
    () =>
      selectedCategory === 'all'
        ? MUNI_QUERY_GUIDE
        : MUNI_QUERY_GUIDE.filter((cat) => cat.id === selectedCategory),
    [selectedCategory]
  );

  const handleSend = () => {
    const text = input.trim();
    if (!text || busy) return;
    setInput('');
    setGuideOpen(false);
    onSend(text);
  };

  const handleQuickAction = (action: MascotQuickAction) => {
    setGuideOpen(false);
    if (action.mode === 'send') {
      onSend(action.prompt);
      return;
    }
    setInput(action.prompt);
    inputRef.current?.focus();
  };

  const handleSelectGuideQuery = (query: MuniQueryExample) => {
    setGuideOpen(false);
    if (query.mode === 'send') {
      onSend(query.prompt);
      return;
    }
    setInput(query.prompt);
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  const handleToggleGuide = () => {
    Keyboard.dismiss();
    setGuideOpen((prev) => !prev);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType={preferences.reduceMotion ? 'none' : 'slide'}
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={{ flex: 1 }} onPress={handleClose} />
        <Animated.View
          style={[
            styles.sheet,
            visible && keyboardOpen && styles.sheetKeyboardOpen,
            { transform: [{ translateY: sheetOffset }] },
          ]}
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
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={guideOpen ? 'Hide possible queries' : 'Show possible queries'}
                  accessibilityState={{ selected: guideOpen }}
                  onPress={handleToggleGuide}
                  style={[styles.guideToggleBtn, guideOpen && styles.guideToggleBtnActive]}
                >
                  <AppIcon
                    name="wand"
                    size={15}
                    color={guideOpen ? palette.primary : palette.muted}
                  />
                  <Text
                    style={[
                      styles.guideToggleText,
                      guideOpen && styles.guideToggleTextActive,
                    ]}
                  >
                    Queries
                  </Text>
                </Pressable>
                {hasConversation ? (
                  <Pressable accessibilityRole="button" accessibilityLabel="Clear chat" onPress={onClear} style={styles.iconBtn}>
                    <AppIcon name="trash" size={16} color={palette.muted} />
                  </Pressable>
                ) : null}
                <Pressable accessibilityRole="button" accessibilityLabel="Close assistant" onPress={handleClose} style={styles.iconBtn}>
                  <AppIcon name="x" size={18} color={palette.text} />
                </Pressable>
              </View>
            </View>
          </View>

          <ScrollView
            ref={scrollRef}
            style={styles.messagesScroll}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={
              guideOpen
                ? styles.guideContainer
                : hasConversation
                  ? styles.messagesWrap
                  : { flexGrow: 1 }
            }
            onContentSizeChange={() => {
              if (hasConversation && !guideOpen) {
                scrollRef.current?.scrollToEnd({ animated: !preferences.reduceMotion });
              }
            }}
          >
            {guideOpen ? (
              <>
                <View style={styles.guideIntroRow}>
                  <View style={styles.guideIntroText}>
                    <Text style={styles.guideTitle}>What you can ask Muni</Text>
                    <Text style={styles.guideSubtitle}>
                      Tap Ask to run right away, or Edit to fill the box and tweak first.
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={hasConversation ? 'Back to chat' : 'Back to welcome'}
                    onPress={() => setGuideOpen(false)}
                    style={styles.guideBackBtn}
                  >
                    <AppIcon name="chevron-left" size={14} color={palette.text} />
                    <Text style={styles.guideBackBtnText}>
                      {hasConversation ? 'Chat' : 'Back'}
                    </Text>
                  </Pressable>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.guideFilterScroll}
                  contentContainerStyle={styles.guideFilterRow}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: selectedCategory === 'all' }}
                    onPress={() => setSelectedCategory('all')}
                    style={[
                      styles.guideFilterChip,
                      selectedCategory === 'all' && styles.guideFilterChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.guideFilterText,
                        selectedCategory === 'all' && styles.guideFilterTextActive,
                      ]}
                    >
                      All
                    </Text>
                  </Pressable>
                  {MUNI_QUERY_GUIDE.map((category) => {
                    const active = selectedCategory === category.id;
                    return (
                      <Pressable
                        key={category.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        onPress={() => setSelectedCategory(category.id)}
                        style={[
                          styles.guideFilterChip,
                          active && styles.guideFilterChipActive,
                        ]}
                      >
                        <AppIcon
                          name={category.icon}
                          size={13}
                          color={active ? palette.primary : palette.muted}
                        />
                        <Text
                          style={[
                            styles.guideFilterText,
                            active && styles.guideFilterTextActive,
                          ]}
                        >
                          {category.shortTitle}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                {visibleGuideCategories.map((category) => (
                  <View key={category.id} style={styles.guideSection}>
                    <View style={styles.guideSectionHeader}>
                      <AppIcon name={category.icon} size={16} color={palette.primary} />
                      <Text style={styles.guideSectionTitle}>{category.title}</Text>
                    </View>
                    <Text style={styles.guideSectionSub}>{category.subtitle}</Text>
                    <View style={styles.guideCard}>
                      {category.queries.map((query, index) => {
                        const isSend = query.mode === 'send';
                        return (
                          <Pressable
                            key={query.id}
                            accessibilityRole="button"
                            accessibilityLabel={`${query.prompt}. ${query.description}`}
                            accessibilityHint={
                              isSend
                                ? 'Sends this query to Muni'
                                : 'Fills the message box with this example'
                            }
                            onPress={() => handleSelectGuideQuery(query)}
                            style={({ pressed }) => [
                              styles.guideRow,
                              index > 0 && styles.guideRowDivider,
                              pressed && { backgroundColor: palette.primaryLight },
                            ]}
                          >
                            <View style={styles.guideRowBody}>
                              <Text style={styles.guidePromptText}>“{query.prompt}”</Text>
                              <Text style={styles.guideDescText}>{query.description}</Text>
                            </View>
                            <View
                              style={[
                                styles.guideModeBadge,
                                isSend ? styles.guideModeSend : styles.guideModePrefill,
                              ]}
                            >
                              <AppIcon
                                name={isSend ? 'arrow-up' : 'pencil'}
                                size={12}
                                color={isSend ? palette.primary : palette.muted}
                              />
                              <Text
                                style={
                                  isSend
                                    ? styles.guideModeTextSend
                                    : styles.guideModeTextPrefill
                                }
                              >
                                {isSend ? 'Ask' : 'Edit'}
                              </Text>
                            </View>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ))}
              </>
            ) : !hasConversation ? (
              visible && (
                <>
                  <MascotWelcome onSelectAction={handleQuickAction} />
                  <View style={styles.welcomeGuideWrap}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="See all possible queries for Muni"
                      onPress={handleToggleGuide}
                      style={({ pressed }) => [
                        styles.welcomeGuideCard,
                        pressed && { backgroundColor: palette.primaryLight },
                      ]}
                    >
                      <View style={styles.welcomeGuideIcon}>
                        <AppIcon name="wand" size={18} color={palette.primary} />
                      </View>
                      <View style={styles.welcomeGuideBody}>
                        <Text style={styles.welcomeGuideTitle}>What you can ask Muni</Text>
                        <Text style={styles.welcomeGuideSubtitle}>
                          Browse Finance, Tasks & Medicine example queries
                        </Text>
                      </View>
                      <AppIcon name="chevron-right" size={18} color={palette.muted} />
                    </Pressable>
                  </View>
                </>
              )
            ) : (
              messages
                .filter((m) => m.id !== 'mascot-greeting')
                .map((message) => {
                  const isUser = message.role === 'user';
                  return (
                    <View
                      key={message.id}
                      style={[styles.bubbleRow, isUser ? styles.bubbleRowUser : styles.bubbleRowAssistant]}
                    >
                      {!isUser ? (
                        <Image
                          source={getMascotImageForMood(message.mood ?? mood)}
                          resizeMode="contain"
                          style={styles.bubbleAvatar}
                        />
                      ) : null}
                      <View style={[styles.bubbleColumn, isUser ? styles.bubbleColumnUser : styles.bubbleColumnAssistant]}>
                        <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAssistant]}>
                          <Text style={isUser ? styles.bubbleTextUser : styles.bubbleTextAssistant}>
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
                style={[styles.sendCircle, { backgroundColor: canSend ? palette.primary : palette.border }]}
              >
                <AppIcon name="arrow-up" size={18} color={canSend ? palette.primaryText : palette.muted} strokeWidth={2.2} />
              </Pressable>
            </View>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
