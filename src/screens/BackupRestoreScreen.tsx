import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardPaste,
  Download,
  Eye,
  EyeOff,
  FileJson2,
  Lock,
  Share2,
  ShieldCheck,
  Upload,
} from 'lucide-react-native';

import { BackupHistoryCard } from '../components/BackupHistoryCard';
import { LoadingDialog } from '../components/LoadingDialog';
import { usePreferences } from '../context/PreferencesContext';
import { useBackupRestore } from '../logic/backup/useBackupRestore';
import { formatShortDate } from '../logic/utils/id';
import { backupStyles as styles } from '../styles/backup.styles';
import { scaleFontSize } from '../styles/theme';

type TabMode = 'export' | 'restore';

export function BackupRestoreScreen() {
  const vm = useBackupRestore();
  const { palette, isDark, preferences } = usePreferences();
  const [tab, setTab] = useState<TabMode>('export');
  const [showExportPw, setShowExportPw] = useState(false);
  const [showImportPw, setShowImportPw] = useState(false);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await vm.refreshHistory();
    } finally {
      setRefreshing(false);
    }
  }

  const size = (v: number) => scaleFontSize(v, preferences.largeText);
  const fieldBg = isDark ? '#1A1328' : '#F4F0FA';
  const okBg = isDark ? '#133122' : '#E7F7EE';
  const okFg = isDark ? '#4ADE80' : '#15803D';
  const errBg = isDark ? '#351420' : '#FEECEC';
  const errFg = isDark ? '#FB7185' : '#BE123C';

  const counts = vm.validatedSession?.preview.tableCounts ?? {};
  const activeTab: TabMode = vm.validatedSession ? 'restore' : tab;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to Settings"
            onPress={vm.goBackToSettings}
            style={({ pressed }) => [styles.backBtn, { backgroundColor: palette.surface, borderColor: palette.border }, pressed && styles.pressed]}
          >
            <ArrowLeft size={20} color={palette.text} strokeWidth={2.2} />
          </Pressable>
          <Text accessibilityRole="header" style={[styles.headerTitle, { color: palette.text, fontSize: size(20) }]}>
            Backup &amp; Restore
          </Text>
          <View style={[styles.encPill, { backgroundColor: palette.primaryLight }]}>
            <Lock size={12} color={palette.primary} strokeWidth={2.3} />
            <Text style={[styles.encText, { color: palette.primary, fontSize: size(11) }]}>AES-256</Text>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                void handleRefresh();
              }}
              tintColor={palette.primary}
              colors={[palette.primary]}
            />
          }
        >
          {vm.statusMessage ? (
            <View style={[styles.banner, { backgroundColor: okBg }]} accessibilityLiveRegion="polite">
              <CheckCircle2 size={16} color={okFg} strokeWidth={2.2} />
              <Text style={[styles.bannerText, { color: okFg, fontSize: size(13) }]}>{vm.statusMessage}</Text>
            </View>
          ) : null}

          {vm.errorMessage ? (
            <View style={[styles.banner, { backgroundColor: errBg }]} accessibilityRole="alert">
              <Text style={[styles.bannerText, { color: errFg, fontSize: size(13) }]}>{vm.errorMessage}</Text>
            </View>
          ) : null}

          <View style={[styles.tabTrack, { backgroundColor: isDark ? '#1A1328' : '#ECE6F6' }]}>
            {([
              { id: 'export' as const, label: 'Export', icon: Download },
              { id: 'restore' as const, label: 'Restore', icon: Upload },
            ]).map((item) => {
              const active = activeTab === item.id;
              const Icon = item.icon;
              return (
                <Pressable key={item.id} accessibilityRole="tab" accessibilityState={{ selected: active }}
                  onPress={() => setTab(item.id)} style={[styles.tabBtn, active && { backgroundColor: palette.surface }]}>
                  <Icon size={15} color={active ? palette.primary : palette.muted} strokeWidth={2.2} />
                  <Text style={[styles.tabLabel, { color: active ? palette.text : palette.muted, fontSize: size(14) }]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {activeTab === 'export' ? (
            <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <View style={styles.cardIntro}>
                <View style={[styles.iconTile, { backgroundColor: palette.primaryLight }]}>
                  <ShieldCheck size={20} color={palette.primary} strokeWidth={2.1} />
                </View>
                <View style={styles.flex}>
                  <Text style={[styles.cardTitle, { color: palette.text, fontSize: size(16) }]}>Create encrypted backup</Text>
                  <Text style={[styles.cardSub, { color: palette.muted, fontSize: size(12) }]}>
                    Uses a separate password from your master login.
                  </Text>
                </View>
              </View>

              <View style={styles.field}>
                <Text style={[styles.label, { color: palette.muted, fontSize: size(12) }]}>Export password</Text>
                <View style={[styles.inputWrap, { backgroundColor: fieldBg, borderColor: palette.border }]}>
                  <TextInput
                    accessibilityLabel="Export password" autoCapitalize="none" autoCorrect={false}
                    editable={!vm.isExporting} onChangeText={vm.setExportPassphrase}
                    placeholder="At least 8 characters" placeholderTextColor={palette.muted}
                    secureTextEntry={!showExportPw} value={vm.exportPassphrase}
                    style={[styles.input, { color: palette.text, fontSize: size(15) }]}
                  />
                  <Pressable hitSlop={8} onPress={() => setShowExportPw((v) => !v)}>
                    {showExportPw ? <EyeOff size={18} color={palette.muted} /> : <Eye size={18} color={palette.muted} />}
                  </Pressable>
                </View>
              </View>

              <View style={styles.field}>
                <Text style={[styles.label, { color: palette.muted, fontSize: size(12) }]}>Confirm password</Text>
                <View style={[styles.inputWrap, { backgroundColor: fieldBg, borderColor: palette.border }]}>
                  <TextInput
                    accessibilityLabel="Confirm export password" autoCapitalize="none" autoCorrect={false}
                    editable={!vm.isExporting} onChangeText={vm.setExportConfirm}
                    placeholder="Re-enter export password" placeholderTextColor={palette.muted}
                    secureTextEntry={!showExportPw} value={vm.exportConfirm}
                    style={[styles.input, { color: palette.text, fontSize: size(15) }]}
                  />
                </View>
              </View>

              <Pressable accessibilityRole="button" disabled={vm.isExporting} onPress={vm.handleExportBackup}
                style={({ pressed }) => [styles.primaryBtn, { backgroundColor: palette.primary }, (pressed || vm.isExporting) && styles.pressed]}>
                <Download size={17} color="#FFFFFF" strokeWidth={2.2} />
                <Text style={[styles.primaryText, { fontSize: size(15) }]}>
                  {vm.isExporting ? 'Encrypting…' : 'Create .json backup'}
                </Text>
              </Pressable>

              {vm.exportedJson ? (
                <View style={[styles.readyBox, { backgroundColor: okBg }]}>
                  <View style={styles.readyTop}>
                    <FileJson2 size={18} color={okFg} strokeWidth={2.1} />
                    <View style={styles.flex}>
                      <Text style={[styles.readyTitle, { color: okFg, fontSize: size(13) }]} numberOfLines={1}>
                        {vm.exportedName || 'tinipigan-backup.json'}
                      </Text>
                      <Text style={[styles.cardSub, { color: palette.muted, fontSize: size(11) }]}>
                        {(vm.exportedJson.length / 1024).toFixed(1)} KB encrypted
                      </Text>
                    </View>
                  </View>
                  <View style={styles.row}>
                    <Pressable accessibilityRole="button" onPress={vm.handleSaveExportFile} style={[styles.actionBtn, { backgroundColor: okFg }]}>
                      <Download size={15} color="#FFFFFF" strokeWidth={2.2} />
                      <Text style={[styles.primaryText, { fontSize: size(13) }]}>Save file</Text>
                    </Pressable>
                    <Pressable accessibilityRole="button" onPress={vm.handleShareExport} style={[styles.actionBtn, { backgroundColor: palette.surface }]}>
                      <Share2 size={15} color={palette.text} strokeWidth={2.1} />
                      <Text style={[styles.secText, { color: palette.text, fontSize: size(13) }]}>Share</Text>
                    </Pressable>
                  </View>
                </View>
              ) : null}
            </View>
          ) : (
            <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Pressable accessibilityRole="button" disabled={vm.isPreviewing || vm.isRestoring} onPress={vm.handlePickImportFile}
                style={({ pressed }) => [
                  styles.dropzone,
                  { backgroundColor: vm.importFileName ? palette.primaryLight : fieldBg, borderColor: vm.importFileName ? palette.primary : palette.border },
                  pressed && styles.pressed,
                ]}>
                <View style={[styles.iconTile, { backgroundColor: palette.surface }]}>
                  <FileJson2 size={20} color={palette.primary} strokeWidth={2.1} />
                </View>
                <Text style={[styles.dropTitle, { color: palette.text, fontSize: size(14) }]} numberOfLines={1}>
                  {vm.importFileName || 'Choose encrypted .json file'}
                </Text>
                <Text style={[styles.cardSub, { color: palette.muted, fontSize: size(12) }]}>
                  {vm.importFileName ? 'Tap to pick a different file' : 'Never decoded until you enter the password'}
                </Text>
              </Pressable>

              <Pressable accessibilityRole="button" onPress={() => setPasteOpen((v) => !v)} style={styles.pasteToggle}>
                <ClipboardPaste size={14} color={palette.primary} strokeWidth={2.1} />
                <Text style={[styles.pasteText, { color: palette.primary, fontSize: size(13) }]}>
                  {pasteOpen ? 'Hide pasted JSON' : 'Or paste JSON instead'}
                </Text>
              </Pressable>

              {pasteOpen ? (
                <TextInput
                  accessibilityLabel="Paste encrypted backup JSON" autoCapitalize="none" autoCorrect={false}
                  editable={!vm.isPreviewing && !vm.isRestoring} multiline onChangeText={vm.setImportJson}
                  placeholder='{"formatVersion":1, ...}' placeholderTextColor={palette.muted} value={vm.importJson}
                  style={[styles.pasteInput, { backgroundColor: fieldBg, borderColor: palette.border, color: palette.text, fontSize: size(13) }]}
                />
              ) : null}

              <View style={styles.field}>
                <Text style={[styles.label, { color: palette.muted, fontSize: size(12) }]}>Export password</Text>
                <View style={[styles.inputWrap, { backgroundColor: fieldBg, borderColor: palette.border }]}>
                  <TextInput
                    accessibilityLabel="Export password to decrypt" autoCapitalize="none" autoCorrect={false}
                    editable={!vm.isPreviewing && !vm.isRestoring} onChangeText={vm.setImportPassphrase}
                    placeholder="Password used during export" placeholderTextColor={palette.muted}
                    secureTextEntry={!showImportPw} value={vm.importPassphrase}
                    style={[styles.input, { color: palette.text, fontSize: size(15) }]}
                  />
                  <Pressable hitSlop={8} onPress={() => setShowImportPw((v) => !v)}>
                    {showImportPw ? <EyeOff size={18} color={palette.muted} /> : <Eye size={18} color={palette.muted} />}
                  </Pressable>
                </View>
              </View>

              <Pressable accessibilityRole="button" disabled={vm.isPreviewing || vm.isRestoring} onPress={vm.handlePreviewImport}
                style={({ pressed }) => [styles.primaryBtn, { backgroundColor: palette.primary }, (pressed || vm.isPreviewing) && styles.pressed]}>
                <Upload size={17} color="#FFFFFF" strokeWidth={2.2} />
                <Text style={[styles.primaryText, { fontSize: size(15) }]}>
                  {vm.isPreviewing ? 'Decrypting…' : 'Decrypt & preview'}
                </Text>
              </Pressable>

              {vm.validatedSession ? (
                <View style={[styles.readyBox, { backgroundColor: fieldBg }]}>
                  <Text style={[styles.cardTitle, { color: palette.text, fontSize: size(14) }]}>Verified backup</Text>
                  <Text style={[styles.cardSub, { color: palette.muted, fontSize: size(12) }]}>
                    {formatShortDate(vm.validatedSession.preview.exportedAt)} · Schema v{vm.validatedSession.preview.schemaVersion}
                  </Text>
                  <View style={styles.row}>
                    {[['Notes', counts.notes], ['Tasks', counts.tasks], ['Events', counts.calendar_events], ['Folders', counts.folders]].map(([lbl, n]) => (
                      <View key={String(lbl)} style={[styles.statChip, { backgroundColor: palette.surface }]}>
                        <Text style={[styles.statNum, { color: palette.text, fontSize: size(14) }]}>{Number(n ?? 0)}</Text>
                        <Text style={[styles.cardSub, { color: palette.muted, fontSize: size(10) }]}>{lbl}</Text>
                      </View>
                    ))}
                  </View>
                  <View style={styles.row}>
                    <Pressable disabled={vm.isRestoring} onPress={vm.handleCancelPreview} style={[styles.actionBtn, { backgroundColor: palette.surface }]}>
                      <Text style={[styles.secText, { color: palette.text, fontSize: size(13) }]}>Cancel</Text>
                    </Pressable>
                    <Pressable disabled={vm.isRestoring} onPress={vm.handleConfirmRestore} style={[styles.actionBtn, { backgroundColor: palette.danger }]}>
                      <Text style={[styles.primaryText, { fontSize: size(13) }]}>{vm.isRestoring ? 'Restoring…' : 'Restore data'}</Text>
                    </Pressable>
                  </View>
                </View>
              ) : null}
            </View>
          )}

          <BackupHistoryCard backupHistory={vm.backupHistory} restoreHistory={vm.restoreHistory} />
        </ScrollView>
      </KeyboardAvoidingView>
      <LoadingDialog
        visible={vm.isExporting || vm.isPreviewing || vm.isRestoring}
        title={
          vm.isExporting
            ? 'Encrypting backup…'
            : vm.isRestoring
              ? 'Restoring your data…'
              : 'Decrypting backup…'
        }
        subtitle="Please keep Tinipigan open."
      />
    </SafeAreaView>
  );
}
