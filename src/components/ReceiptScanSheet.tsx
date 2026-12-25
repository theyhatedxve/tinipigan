import { useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Camera, CheckCircle2, ImagePlus, ScanLine } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import { EXPENSE_CATEGORIES, saveExpenseRecord } from '../logic/finance/cashflowRepository';
import { parseMoneyInputToMinor } from '../logic/finance/moneyMath';
import { pickReceiptPhoto, scanReceiptImage } from '../logic/finance/receiptScanner';
import { scaleFontSize } from '../styles/theme';
import { AppDialog } from './AppDialog';
import { AppIcon } from './AppIcon';
import { CashflowPickerMenu, currencySymbol } from './CashflowPickerMenu';

export type ReceiptScanSheetProps = {
  visible: boolean;
  currencyCode: string;
  wallets: { id: string; name: string }[];
  onClose: () => void;
  onSaved: () => void;
};

export function ReceiptScanSheet({ visible, currencyCode, wallets, onClose, onSaved }: ReceiptScanSheetProps) {
  const { palette, isDark, preferences } = usePreferences();
  const scanId = useRef(0);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [merchant, setMerchant] = useState('');
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [walletId, setWalletId] = useState<string>(wallets[0]?.id ?? '');
  const [scanStatus, setScanStatus] = useState<'idle' | 'scanning' | 'found' | 'manual'>('idle');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [walletMenuOpen, setWalletMenuOpen] = useState(false);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);

  const softBg = isDark ? '#1A1328' : '#F4F0FA';
  const accent = '#E11D48';
  const successBg = isDark ? '#122B1E' : '#E6F7ED';
  const successFg = isDark ? '#4ADE80' : '#15803D';
  const warnBg = isDark ? '#3B2D12' : '#FEF3C7';
  const warnFg = isDark ? '#FBBF24' : '#B45309';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);
  const activeWallet = wallets.find((w) => w.id === walletId) ?? wallets[0];

  function resetAndClose() {
    scanId.current++;
    setImageUri(null);
    setAmount('');
    setMerchant('');
    setScanStatus('idle');
    setStatusMessage(null);
    setError(null);
    onClose();
  }

  async function pickAndScan(fromCamera: boolean) {
    setError(null);
    const id = ++scanId.current;
    const picked = await pickReceiptPhoto(fromCamera);
    if (id !== scanId.current) return;
    if (!picked.ok) { setError(picked.error); return; }
    const uri = picked.data;
    if (!uri) return;

    setAmount('');
    setMerchant('');
    setImageUri(uri);
    setScanStatus('scanning');
    setStatusMessage('Reading receipt total…');

    const scan = await scanReceiptImage(uri);
    if (id !== scanId.current) return;
    if (!scan.ok) { setScanStatus('manual'); setStatusMessage(scan.error); return; }

    if (scan.data.amountText) {
      setAmount(scan.data.amountText);
      setScanStatus('found');
      setStatusMessage(`Detected ${currencySymbol(currencyCode)}${scan.data.amountText}`);
    } else {
      setScanStatus('manual');
      setStatusMessage('Could not detect the total. Enter it below.');
    }
    if (scan.data.merchant) setMerchant(scan.data.merchant);
  }

  async function handleSave() {
    if (saving || scanStatus === 'scanning') return;
    const parsed = parseMoneyInputToMinor(amount, false, currencyCode);
    if (!parsed.ok || parsed.data <= 0) { setError('Enter a valid amount greater than 0.'); return; }
    setSaving(true);
    setError(null);
    const res = await saveExpenseRecord({
      source: merchant.trim() || category,
      amountMinor: parsed.data,
      currencyCode,
      categoryName: category,
      occurredAt: Date.now(),
      notes: imageUri ? 'Receipt scanned' : 'Logged via receipt scanner',
      accountId: activeWallet?.id || undefined,
    });
    setSaving(false);
    if (!res.ok) { setError(res.error); return; }
    onSaved();
    resetAndClose();
  }

  const walletOptions = wallets.map((w) => ({ id: w.id, label: w.name, badgeText: (w.name || 'W').charAt(0).toUpperCase() }));
  const categoryOptions = EXPENSE_CATEGORIES.map((c) => ({ id: c, label: c, badgeText: c.charAt(0).toUpperCase() }));

  return (
    <>
      <AppDialog
        visible={visible}
        onClose={resetAndClose}
        variant="sheet"
        title="Scan receipt"
        subtitle="Capture a photo to auto-fill total"
        maxHeightPct="92%"
        footer={
          <>
            <Pressable onPress={resetAndClose} style={({ pressed }) => [styles.secondaryBtn, { backgroundColor: softBg }, pressed && styles.pressed]}>
              <Text style={[styles.secondaryText, { color: palette.text, fontSize: size(14) }]}>Cancel</Text>
            </Pressable>
            <Pressable disabled={saving || scanStatus === 'scanning'} onPress={() => void handleSave()}
              style={({ pressed }) => [styles.primaryBtn, { backgroundColor: accent }, pressed && styles.pressed]}>
              <Text style={[styles.primaryText, { fontSize: size(14) }]}>{saving ? 'Saving…' : 'Save expense'}</Text>
            </Pressable>
          </>
        }
      >
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={[styles.previewBox, { backgroundColor: softBg }]}>
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.previewImg} resizeMode="cover" />
            ) : (
              <View style={styles.previewEmpty}>
                <ScanLine size={28} color={palette.primary} strokeWidth={2} />
                <Text style={[styles.previewHint, { color: palette.muted, fontSize: size(13) }]}>
                  Take a photo to auto-read the total
                </Text>
              </View>
            )}
            {scanStatus === 'scanning' ? (
              <View style={styles.scanningOverlay}>
                <ActivityIndicator color="#FFFFFF" />
                <Text style={styles.scanningText}>Scanning total…</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.captureRow}>
            <Pressable accessibilityRole="button" disabled={saving || scanStatus === 'scanning'} onPress={() => void pickAndScan(true)}
              style={({ pressed }) => [styles.captureBtn, { backgroundColor: palette.primary }, pressed && styles.pressed]}>
              <Camera size={16} color="#FFFFFF" strokeWidth={2.1} />
              <Text style={[styles.capturePrimaryText, { fontSize: size(13) }]}>Take photo</Text>
            </Pressable>
            <Pressable accessibilityRole="button" disabled={saving || scanStatus === 'scanning'} onPress={() => void pickAndScan(false)}
              style={({ pressed }) => [styles.captureBtn, { backgroundColor: softBg }, pressed && styles.pressed]}>
              <ImagePlus size={16} color={palette.text} strokeWidth={2.1} />
              <Text style={[styles.captureSecText, { color: palette.text, fontSize: size(13) }]}>Gallery</Text>
            </Pressable>
          </View>

          {statusMessage && scanStatus !== 'scanning' ? (
            <View style={[styles.statusBanner, { backgroundColor: scanStatus === 'found' ? successBg : warnBg }]}>
              {scanStatus === 'found' ? <CheckCircle2 size={16} color={successFg} /> : <ScanLine size={16} color={warnFg} />}
              <Text style={[styles.statusText, { color: scanStatus === 'found' ? successFg : warnFg, fontSize: size(12) }]}>
                {statusMessage}
              </Text>
            </View>
          ) : null}

          <View style={[styles.amountCard, { backgroundColor: softBg }]}>
            <Text style={[styles.label, { color: palette.muted, fontSize: size(11) }]}>Total amount</Text>
            <View style={styles.amountRow}>
              <Text style={[styles.currencySign, { color: accent, fontSize: size(26) }]}>{currencySymbol(currencyCode)}</Text>
              <TextInput
                value={amount} editable={scanStatus !== 'scanning'} onChangeText={setAmount}
                placeholder="0.00" placeholderTextColor={isDark ? '#4B3E66' : '#C9BFE0'}
                keyboardType="decimal-pad" style={[styles.amountInput, { color: palette.text, fontSize: size(34) }]}
              />
            </View>
          </View>

          <TextInput
            value={merchant} editable={scanStatus !== 'scanning'} onChangeText={setMerchant}
            placeholder="Merchant or store name" placeholderTextColor={palette.muted}
            style={[styles.input, { backgroundColor: softBg, color: palette.text, fontSize: size(14) }]} maxLength={120}
          />

          <View style={[styles.groupCard, { backgroundColor: softBg }]}>
            <Pressable accessibilityRole="button" onPress={() => setCategoryMenuOpen(true)} style={styles.settingRow}>
              <Text style={[styles.settingLabel, { color: palette.muted, fontSize: size(13) }]}>Category</Text>
              <View style={styles.settingValWrap}>
                <Text style={[styles.settingVal, { color: palette.text, fontSize: size(14) }]}>{category}</Text>
                <AppIcon name="chevron-right" size={16} color={palette.muted} />
              </View>
            </Pressable>
            {wallets.length > 0 ? (
              <>
                <View style={[styles.divider, { borderTopColor: palette.border }]} />
                <Pressable accessibilityRole="button" onPress={() => setWalletMenuOpen(true)} style={styles.settingRow}>
                  <Text style={[styles.settingLabel, { color: palette.muted, fontSize: size(13) }]}>Pay from</Text>
                  <View style={styles.settingValWrap}>
                    <Text style={[styles.settingVal, { color: palette.text, fontSize: size(14) }]}>{activeWallet?.name ?? 'Wallet'}</Text>
                    <AppIcon name="chevron-right" size={16} color={palette.muted} />
                  </View>
                </Pressable>
              </>
            ) : null}
          </View>

          {error ? (
            <View style={[styles.statusBanner, { backgroundColor: isDark ? '#351420' : '#FEECEC' }]}>
              <Text style={{ color: isDark ? '#FB7185' : '#BE123C', fontWeight: '600', fontSize: size(12) }}>{error}</Text>
            </View>
          ) : null}
        </ScrollView>
      </AppDialog>

      <CashflowPickerMenu visible={categoryMenuOpen} title="Select Category" options={categoryOptions} selectedId={category} accentColor={accent} onSelect={setCategory} onClose={() => setCategoryMenuOpen(false)} />
      <CashflowPickerMenu visible={walletMenuOpen} title="Pay From Wallet" options={walletOptions} selectedId={activeWallet?.id ?? ''} accentColor={accent} onSelect={setWalletId} onClose={() => setWalletMenuOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 18, paddingBottom: 14, gap: 12 },
  previewBox: { height: 144, borderRadius: 18, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  previewImg: { width: '100%', height: '100%' },
  previewEmpty: { alignItems: 'center', gap: 8 },
  previewHint: { fontWeight: '600' },
  scanningOverlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(20, 10, 38, 0.65)', alignItems: 'center', justifyContent: 'center', gap: 8 },
  scanningText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  captureRow: { flexDirection: 'row', gap: 10 },
  captureBtn: { flex: 1, minHeight: 44, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  capturePrimaryText: { color: '#FFFFFF', fontWeight: '700' },
  captureSecText: { fontWeight: '700' },
  statusBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12 },
  statusText: { flex: 1, fontWeight: '600', lineHeight: 17 },
  amountCard: { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10, gap: 2 },
  label: { fontWeight: '700' },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  currencySign: { fontWeight: '800' },
  amountInput: { flex: 1, fontWeight: '800', letterSpacing: -0.8, fontVariant: ['tabular-nums'], paddingVertical: 0 },
  input: { borderRadius: 14, paddingHorizontal: 14, minHeight: 46, fontWeight: '600' },
  groupCard: { borderRadius: 16, overflow: 'hidden' },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, marginLeft: 14 },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, minHeight: 48 },
  settingLabel: { fontWeight: '600' },
  settingValWrap: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  settingVal: { fontWeight: '700' },
  secondaryBtn: { flex: 1, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontWeight: '700' },
  primaryBtn: { flex: 1.4, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: '#FFFFFF', fontWeight: '800' },
  pressed: { opacity: 0.74 },
});
