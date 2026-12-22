import { Pressable, Text, View } from 'react-native';

import { formatMinorToMoney } from '../logic/finance/moneyMath';
import type { useBudget } from '../logic/finance/useBudget';
import type { getBudgetStyles } from '../styles/budget.styles';
import { AppIcon } from './AppIcon';

type EnvelopeItem = NonNullable<
  ReturnType<typeof useBudget>['snapshot']
>['envelopes'][number];

export type BudgetEnvelopeListProps = {
  envelopes: EnvelopeItem[];
  styles: ReturnType<typeof getBudgetStyles>;
  primaryColor: string;
  onNewEnvelope: () => void;
};

export function BudgetEnvelopeList({
  envelopes,
  styles,
  primaryColor,
  onNewEnvelope,
}: BudgetEnvelopeListProps) {
  return (
    <View style={styles.sectionBlock}>
      <View style={styles.sectionHeaderRow}>
        <Text accessibilityRole="header" style={styles.sectionHeading}>
          Envelopes
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={onNewEnvelope}
          style={({ pressed }) => [
            styles.addEnvelopeLink,
            pressed && styles.pressed,
          ]}
        >
          <AppIcon name="plus" color={primaryColor} size={15} />
          <Text style={styles.addEnvelopeText}>New</Text>
        </Pressable>
      </View>

      <View style={styles.groupSurface}>
        {envelopes.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyTitle}>No envelopes yet</Text>
            <Text style={styles.emptyText}>
              Tap New above to start dividing your monthly budget.
            </Text>
          </View>
        ) : (
          envelopes.map((envelope, idx) => {
            const total = envelope.openingMinor + envelope.allocatedMinor;
            const isOver = envelope.remainingMinor < 0;
            const ratio =
              total > 0
                ? Math.min(1, Math.max(0, envelope.spentMinor / total))
                : isOver
                  ? 1
                  : 0;
            const initial =
              envelope.name.trim().charAt(0).toUpperCase() || 'E';

            return (
              <View key={envelope.id}>
                {idx > 0 ? <View style={styles.divider} /> : null}
                <View style={styles.envelopeRow}>
                  <View
                    style={[styles.envAvatar, isOver && styles.envAvatarOver]}
                  >
                    <Text
                      style={[
                        styles.envAvatarText,
                        isOver && styles.envAvatarTextOver,
                      ]}
                    >
                      {initial}
                    </Text>
                  </View>

                  <View style={styles.envCenter}>
                    <Text style={styles.envelopeName} numberOfLines={1}>
                      {envelope.name}
                    </Text>
                    <View style={styles.progressTrack}>
                      <View
                        style={[
                          isOver ? styles.progressFillOver : styles.progressFill,
                          { width: `${Math.round(ratio * 100)}%` },
                        ]}
                      />
                    </View>
                    <Text style={styles.envelopeSpentText}>
                      {formatMinorToMoney(
                        envelope.spentMinor,
                        envelope.currencyCode
                      )}{' '}
                      of {formatMinorToMoney(total, envelope.currencyCode)}
                    </Text>
                  </View>

                  <View style={styles.envRight}>
                    <Text
                      style={
                        isOver
                          ? styles.envelopeOverText
                          : styles.envelopeLeftText
                      }
                    >
                      {formatMinorToMoney(
                        Math.abs(envelope.remainingMinor),
                        envelope.currencyCode
                      )}
                    </Text>
                    <Text style={styles.envRightCaption}>
                      {isOver ? 'over' : 'left'}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })
        )}
      </View>
    </View>
  );
}
