import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { usePreferences } from '../context/PreferencesContext';
import type { MedicationView } from '../logic/medicine/medicineRepository';
import { scaleFontSize } from '../styles/theme';
import { AppDialog } from './AppDialog';
import { AppIcon } from './AppIcon';

const RESTOCK_PRESETS = [10, 30, 60] as const;

export function MedicineActionSheets({
  menuMed, restockTarget, restockQty, onChangeRestockQty,
  onCloseMenu, onStartRestock, onEdit, onDelete, onCloseRestock, onSubmitRestock,
}: {
  menuMed: MedicationView | null;
  restockTarget: MedicationView | null;
  restockQty: string;
  onChangeRestockQty: (q: string) => void;
  onCloseMenu: () => void;
  onStartRestock: (m: MedicationView) => void;
  onEdit: (m: MedicationView) => void;
  onDelete: (m: MedicationView) => void;
  onCloseRestock: () => void;
  onSubmitRestock: () => void;
}) {
  const { palette, isDark, preferences } = usePreferences();
  const softBg = isDark ? '#1A1328' : '#F4F0FA';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);

  return (
    <>
      <AppDialog visible={menuMed !== null} onClose={onCloseMenu} variant="sheet" title={menuMed?.displayName}>
        {menuMed ? (
          <View style={[styles.menuCard, { backgroundColor: softBg }]}>
            <Pressable onPress={() => onStartRestock(menuMed)} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
              <AppIcon name="plus" size={18} color={palette.primary} />
              <Text style={[styles.menuText, { color: palette.text, fontSize: size(14) }]}>Restock medicine</Text>
            </Pressable>
            <View style={[styles.divider, { borderTopColor: palette.border }]} />
            <Pressable onPress={() => onEdit(menuMed)} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
              <AppIcon name="pencil" size={17} color={palette.primary} />
              <Text style={[styles.menuText, { color: palette.text, fontSize: size(14) }]}>Edit medicine</Text>
            </Pressable>
            <View style={[styles.divider, { borderTopColor: palette.border }]} />
            <Pressable onPress={() => onDelete(menuMed)} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
              <AppIcon name="trash" size={17} color={palette.danger} />
              <Text style={[styles.menuText, { color: palette.danger, fontSize: size(14) }]}>Delete medicine</Text>
            </Pressable>
          </View>
        ) : null}
      </AppDialog>

      <AppDialog
        visible={restockTarget !== null}
        onClose={onCloseRestock}
        variant="sheet"
        title={`Restock ${restockTarget?.displayName ?? ''}`}
        subtitle="Add units bought to your stock"
        footer={
          <>
            <Pressable onPress={onCloseRestock} style={({ pressed }) => [styles.secondaryBtn, { backgroundColor: softBg }, pressed && styles.pressed]}>
              <Text style={[styles.secondaryText, { color: palette.text, fontSize: size(14) }]}>Cancel</Text>
            </Pressable>
            <Pressable onPress={onSubmitRestock} style={({ pressed }) => [styles.primaryBtn, { backgroundColor: palette.primary }, pressed && styles.pressed]}>
              <Text style={[styles.primaryText, { fontSize: size(14) }]}>Add stock</Text>
            </Pressable>
          </>
        }
      >
        <View style={styles.body}>
          <TextInput
            value={restockQty}
            onChangeText={onChangeRestockQty}
            keyboardType="number-pad"
            style={[styles.input, styles.num, { backgroundColor: softBg, color: palette.text, fontSize: size(22) }]}
          />
          <View style={[styles.segTrack, { backgroundColor: softBg }]}>
            {RESTOCK_PRESETS.map((qty) => {
              const active = restockQty === String(qty);
              return (
                <Pressable key={qty} onPress={() => onChangeRestockQty(String(qty))}
                  style={[styles.segPill, active && { backgroundColor: palette.primary }]}>
                  <Text style={[styles.segText, { color: active ? palette.primaryText : palette.text, fontSize: size(13) }]}>
                    +{qty}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </AppDialog>
    </>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 18, paddingBottom: 14, gap: 12 },
  input: { borderRadius: 14, paddingHorizontal: 14, minHeight: 50, textAlign: 'center' },
  num: { fontVariant: ['tabular-nums'], fontWeight: '800' },
  segTrack: { flexDirection: 'row', borderRadius: 12, padding: 4, gap: 4 },
  segPill: { flex: 1, minHeight: 38, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  segText: { fontWeight: '700' },
  secondaryBtn: { flex: 1, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontWeight: '700' },
  primaryBtn: { flex: 1.4, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: '#FFFFFF', fontWeight: '800' },
  menuCard: { marginHorizontal: 18, marginBottom: 14, borderRadius: 16, overflow: 'hidden' },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, minHeight: 50 },
  menuText: { fontWeight: '600' },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, marginLeft: 44 },
  pressed: { opacity: 0.74 },
});
