import { Pressable, StyleSheet, Text, View } from 'react-native';

import { EXTRA_MONEY_ENVELOPE_NAME } from '../logic/finance/cashflowRepository';
import { formatMinorToMoney } from '../logic/finance/moneyMath';
import type { useCashflow } from '../logic/finance/useCashflow';
import type { getCashflowStyles } from '../styles/cashflow.styles';
import { AppDialog } from './AppDialog';

type CashflowVM = ReturnType<typeof useCashflow>;
type CashflowStyles = ReturnType<typeof getCashflowStyles>;

function formatIsoDate(timestampMs: number): string {
  const d = new Date(timestampMs);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export type CashflowPreviewSheetProps = {
  isIncome: boolean;
  vm: CashflowVM;
  styles: CashflowStyles;
  mutedColor: string;
};

export function CashflowPreviewSheet({ isIncome, vm, styles }: CashflowPreviewSheetProps) {
  const rec = vm.previewRecord;
  const signPrefix = isIncome ? '+' : '-';

  return (
    <AppDialog
      visible={rec !== null}
      onClose={() => vm.setPreviewRecord(null)}
      variant="sheet"
      title={rec?.source}
      subtitle={rec ? `${formatIsoDate(rec.occurredAt)} · ${rec.categoryName}` : undefined}
      footer={
        rec ? (
          <>
            <Pressable accessibilityRole="button" onPress={() => vm.confirmDelete(rec)}
              style={({ pressed }) => [styles.footerBtnDanger, pressed && styles.pressed]}>
              <Text style={styles.footerBtnDangerText}>Delete</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => vm.openEditModal(rec)}
              style={({ pressed }) => [styles.footerBtnPrimary, pressed && styles.pressed]}>
              <Text style={styles.footerBtnPrimaryText}>Edit</Text>
            </Pressable>
          </>
        ) : null
      }
    >
      {rec ? (
        <View style={local.body}>
          <Text style={isIncome ? styles.previewHeroAmountIncome : styles.previewHeroAmountExpense}>
            {signPrefix} {formatMinorToMoney(rec.amountMinor, rec.currencyCode)}
          </Text>
          <View style={styles.detailGroup}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>{isIncome ? 'Source' : 'Envelope'}</Text>
              <Text style={styles.detailValue}>
                {isIncome ? rec.source : rec.envelopeName || EXTRA_MONEY_ENVELOPE_NAME}
              </Text>
            </View>
            {rec.notes ? (
              <View style={[styles.detailRow, styles.detailDivider]}>
                <Text style={styles.detailLabel}>Notes</Text>
                <Text style={styles.detailValue}>{rec.notes}</Text>
              </View>
            ) : null}
          </View>
        </View>
      ) : null}
    </AppDialog>
  );
}

const local = StyleSheet.create({
  body: { paddingHorizontal: 18, paddingBottom: 16, gap: 14 },
});
