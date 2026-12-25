import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { AppIcon } from '../AppIcon';
import { usePreferences } from '../../context/PreferencesContext';
import type { LiteralEnvelopeCard } from '../../logic/finance/cashflowRepository';
import { scaleFontSize } from '../../styles/theme';
import type { Styles } from './FinanceControls';

export function BudgetEnvelopes({
  styles,
  literalEnvelopes,
  displayMoney,
  onNew,
  onDetails,
}: {
  styles: Styles;
  literalEnvelopes: LiteralEnvelopeCard[];
  displayMoney: (minor: number, code: string) => string;
  onNew: () => void;
  onDetails: (envelope: LiteralEnvelopeCard) => void;
}) {
  const { palette, preferences } = usePreferences();
  const { width, fontScale } = useWindowDimensions();
  const stackAmounts = width < 350 || fontScale > 1.25 || preferences.largeText;
  const size = (value: number) => scaleFontSize(value, preferences.largeText);
  const [highlightedEnvelopeId, setHighlightedEnvelopeId] = useState<string | null>(null);
  const [stackOffset, setStackOffset] = useState(0);
  const total = literalEnvelopes.length;
  const offset = total ? stackOffset % total : 0;
  const visibleEnvelopes = Array.from({ length: Math.min(3, total) }, (_, index) =>
    literalEnvelopes[(offset + index) % total]
  );

  function rotate(direction: number) {
    setStackOffset((previous) => (previous % total + direction + total) % total);
    setHighlightedEnvelopeId(null);
  }

  const amountStyle = [envelopeStyles.amount, { color: palette.text, fontSize: size(15) }];
  const listColors = { backgroundColor: palette.surface, borderColor: palette.border };

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionTitleCluster}>
          <Text accessibilityRole="header" style={styles.sectionEyebrow}>Envelopes</Text>
          <Text style={styles.sectionCountText}>{total}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={onNew}
          style={({ pressed }) => [
            styles.sectionPillBtn, envelopeStyles.touchTarget, pressed && styles.pressed,
          ]}
        >
          <AppIcon name="plus" size={14} color={palette.primary} />
          <Text style={styles.sectionPillBtnText}>New envelope</Text>
        </Pressable>
      </View>

      <View style={[envelopeStyles.list, listColors]}>
        {visibleEnvelopes.length === 0 && (
          <Text style={[envelopeStyles.empty, { color: palette.muted, fontSize: size(14) }]}>
            No envelopes yet
          </Text>
        )}
        {visibleEnvelopes.map((envelope, index) => {
          const selected = highlightedEnvelopeId === envelope.id;
          const balance = displayMoney(envelope.balanceMinor, envelope.currencyCode);
          const details = envelope.isExtraMoney ? 'Remainder & auto expenses' : envelope.currencyCode;
          return (
            <Pressable
              key={envelope.id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${envelope.name}, ${details}, ${balance}`}
              accessibilityHint={selected ? 'Opens envelope details' : 'Selects the envelope'}
              onPress={() => {
                if (selected) onDetails(envelope);
                else setHighlightedEnvelopeId(envelope.id);
              }}
              style={({ pressed }) => [
                envelopeStyles.row,
                index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: palette.border },
                selected && { backgroundColor: palette.primaryLight },
                pressed && styles.pressed,
              ]}
            >
              <View style={[envelopeStyles.icon, { backgroundColor: palette.background }]}>
                <AppIcon name="envelope" size={18} color={palette.primary} />
                <View style={[envelopeStyles.marker, { backgroundColor: envelope.colorToken, borderColor: palette.background }]} />
              </View>
              <View style={envelopeStyles.details}>
                <Text style={[envelopeStyles.name, { color: palette.text, fontSize: size(15) }]}>{envelope.name}</Text>
                <Text style={{ color: palette.muted, fontSize: size(12) }}>{details}</Text>
                {stackAmounts && <Text style={amountStyle}>{balance}</Text>}
                {selected && (
                  <Text style={[envelopeStyles.name, { color: palette.primary, fontSize: size(12) }]}>
                    Tap again for details
                  </Text>
                )}
              </View>
              {!stackAmounts && (
                <Text adjustsFontSizeToFit numberOfLines={1} style={[amountStyle, envelopeStyles.inlineAmount]}>
                  {balance}
                </Text>
              )}
              <AppIcon name="chevron-right" size={14} color={palette.muted} />
            </Pressable>
          );
        })}
      </View>

      {total > 3 && (
        <View style={envelopeStyles.pager}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous envelope"
            onPress={() => rotate(-1)}
            style={({ pressed }) => [envelopeStyles.pageButton, pressed && styles.pressed]}
          >
            <AppIcon name="chevron-left" size={18} color={palette.primary} />
          </Pressable>
          <Text style={{ color: palette.muted, fontSize: size(12) }}>
            {offset + 1} of {total}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next envelope"
            onPress={() => rotate(1)}
            style={({ pressed }) => [envelopeStyles.pageButton, pressed && styles.pressed]}
          >
            <AppIcon name="chevron-right" size={18} color={palette.primary} />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const envelopeStyles = StyleSheet.create({
  list: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  touchTarget: { height: 'auto', minHeight: 44 },
  row: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  icon: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  marker: { width: 10, height: 10, borderWidth: 1, borderRadius: 5, position: 'absolute', right: 3, top: 3 },
  details: { flex: 1, minWidth: 0, gap: 3 },
  name: { fontWeight: '700' },
  amount: { fontWeight: '700', fontVariant: ['tabular-nums'] },
  inlineAmount: { maxWidth: '40%', flexShrink: 1, textAlign: 'right' },
  empty: { padding: 16 },
  pager: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pageButton: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
