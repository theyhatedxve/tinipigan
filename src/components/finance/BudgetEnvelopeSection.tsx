import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import {
  createLiteralEnvelope,
  ENVELOPE_PALETTE,
  type LiteralEnvelopeCard,
} from '../../logic/finance/cashflowRepository';
import { AppDialog } from '../AppDialog';
import { AppIcon } from '../AppIcon';
import { BudgetEnvelopes } from './BudgetEnvelopes';
import { Action, type Styles } from './FinanceControls';

export function BudgetEnvelopeSection({
  styles, paletteMuted, currencyCode, displayMoney, literalEnvelopes, refreshEnvelopes,
}: {
  styles: Styles;
  paletteMuted: string;
  currencyCode: string;
  displayMoney: (minor: number, code: string) => string;
  literalEnvelopes: LiteralEnvelopeCard[];
  refreshEnvelopes: () => Promise<void>;
}) {
  const [detailEnvelope, setDetailEnvelope] = useState<LiteralEnvelopeCard | null>(null);
  const [newEnvOpen, setNewEnvOpen] = useState(false);
  const [newEnvName, setNewEnvName] = useState('');
  const [newEnvColor, setNewEnvColor] = useState<string>(ENVELOPE_PALETTE[1]);
  const [newEnvError, setNewEnvError] = useState<string | null>(null);
  const [savingEnv, setSavingEnv] = useState(false);

  async function handleCreateEnvelope() {
    if (savingEnv) return;
    setSavingEnv(true);
    setNewEnvError(null);
    const res = await createLiteralEnvelope(newEnvName, newEnvColor, currencyCode);
    setSavingEnv(false);
    if (!res.ok) { setNewEnvError(res.error); return; }
    setNewEnvName('');
    setNewEnvOpen(false);
    await refreshEnvelopes();
  }

  return (
    <>
      <BudgetEnvelopes
        styles={styles}
        literalEnvelopes={literalEnvelopes}
        displayMoney={displayMoney}
        onNew={() => { setNewEnvError(null); setNewEnvOpen(true); }}
        onDetails={setDetailEnvelope}
      />

      <AppDialog
        visible={detailEnvelope !== null}
        onClose={() => setDetailEnvelope(null)}
        variant="sheet"
        title={detailEnvelope?.name ?? 'Envelope'}
        subtitle={detailEnvelope?.isExtraMoney ? 'Auto unallocated balance' : 'Custom budget envelope'}
        footer={<Action styles={styles} label="Done" primary onPress={() => setDetailEnvelope(null)} />}
      >
        {detailEnvelope ? (
          <View style={local.body}>
            <View style={[styles.detailHeroBanner, { backgroundColor: detailEnvelope.colorToken }]}>
              <View style={styles.envelopeHeaderRow}>
                <Text style={styles.literalBalanceLabel}>
                  CURRENT BALANCE · {detailEnvelope.currencyCode}
                </Text>
                {detailEnvelope.isExtraMoney ? (
                  <View style={styles.literalAutoBadge}>
                    <Text style={styles.literalAutoText}>AUTO</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.literalBalanceAmount}>
                {displayMoney(detailEnvelope.balanceMinor, detailEnvelope.currencyCode)}
              </Text>
            </View>

            <View style={styles.detailStatRow}>
              <View style={styles.detailStatBox}>
                <Text style={styles.detailStatLabel}>Allocated</Text>
                <Text style={styles.detailStatValue} numberOfLines={1}>
                  {displayMoney(detailEnvelope.allocatedMinor, detailEnvelope.currencyCode)}
                </Text>
              </View>
              <View style={styles.detailStatBox}>
                <Text style={styles.detailStatLabel}>Spent</Text>
                <Text style={styles.detailStatValue} numberOfLines={1}>
                  {displayMoney(detailEnvelope.spentMinor, detailEnvelope.currencyCode)}
                </Text>
              </View>
            </View>
          </View>
        ) : null}
      </AppDialog>

      <AppDialog
        visible={newEnvOpen}
        onClose={() => setNewEnvOpen(false)}
        variant="sheet"
        title="New envelope"
        subtitle={`Currency: ${currencyCode}`}
        footer={
          <>
            <Action styles={styles} label="Cancel" onPress={() => setNewEnvOpen(false)} />
            <Action styles={styles} label={savingEnv ? 'Saving...' : 'Create'} primary disabled={savingEnv} onPress={() => void handleCreateEnvelope()} />
          </>
        }
      >
        <View style={local.body}>
          <View style={styles.field}>
            <Text style={styles.label}>Envelope name</Text>
            <TextInput
              value={newEnvName}
              onChangeText={setNewEnvName}
              placeholder="e.g. Savings, Bills, Groceries"
              placeholderTextColor={paletteMuted}
              style={styles.input}
              maxLength={60}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Envelope color</Text>
            <View style={styles.swatchRow}>
              {ENVELOPE_PALETTE.map((hex) => {
                const selected = newEnvColor === hex;
                return (
                  <Pressable key={hex} onPress={() => setNewEnvColor(hex)}
                    style={[styles.swatch, { backgroundColor: hex }, selected && styles.swatchSelected]}>
                    {selected ? <AppIcon name="check" size={16} color="#FFFFFF" /> : null}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {newEnvError ? <Text style={styles.error}>{newEnvError}</Text> : null}
        </View>
      </AppDialog>
    </>
  );
}

const local = StyleSheet.create({
  body: { paddingHorizontal: 18, paddingBottom: 14, gap: 14 },
});
