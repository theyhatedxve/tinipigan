import {
  Pressable,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { formatMinorToMoney } from '../logic/finance/moneyMath';
import type { useBudget } from '../logic/finance/useBudget';
import type { getBudgetStyles } from '../styles/budget.styles';

type BudgetVM = ReturnType<typeof useBudget>;
type BudgetStyles = ReturnType<typeof getBudgetStyles>;

export function BudgetField({
  styles,
  label,
  placeholderTextColor,
  ...props
}: TextInputProps & { styles: BudgetStyles; label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={placeholderTextColor}
        style={styles.input}
        {...props}
      />
    </View>
  );
}

export function BudgetChoices<T extends string>({
  styles,
  label,
  items,
  value,
  onChange,
  disabled,
}: {
  styles: BudgetStyles;
  label: string;
  items: readonly { id: T; name: string }[];
  value: T | '';
  onChange: (id: T) => void;
  disabled: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.choices}>
        {items.map((item) => {
          const isSelected = value === item.id;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected, disabled }}
              disabled={disabled}
              onPress={() => onChange(item.id)}
              style={[
                styles.choice,
                isSelected && styles.selected,
                disabled && styles.disabled,
              ]}
            >
              <Text
                style={isSelected ? styles.selectedLabel : styles.choiceLabel}
              >
                {item.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function BudgetAllocateForm({
  budget,
  styles,
}: {
  budget: BudgetVM;
  styles: BudgetStyles;
}) {
  const snapshot = budget.snapshot;
  if (!snapshot) return null;

  return (
    <View style={styles.accordionBody}>
      <BudgetChoices
        styles={styles}
        label="Action"
        items={[
          { id: 'allocate', name: 'Allocate' },
          { id: 'transfer', name: 'Move' },
          { id: 'divide', name: 'Divider' },
        ]}
        value={budget.mode}
        onChange={budget.setMode}
        disabled={budget.busy}
      />

      {budget.mode !== 'divide' ? (
        <BudgetChoices
          styles={styles}
          label={budget.mode === 'transfer' ? 'From envelope' : 'Envelope'}
          items={snapshot.envelopes}
          value={budget.sourceId}
          onChange={budget.setSourceId}
          disabled={budget.busy}
        />
      ) : null}

      {budget.mode === 'transfer' ? (
        <BudgetChoices
          styles={styles}
          label="To envelope"
          items={snapshot.envelopes.filter(
            (item) => item.id !== budget.sourceId
          )}
          value={budget.destinationId}
          onChange={budget.setDestinationId}
          disabled={budget.busy}
        />
      ) : null}

      <BudgetField
        styles={styles}
        label={`Amount (${snapshot.selection.currencyCode})`}
        value={budget.amount}
        onChangeText={budget.setAmount}
        keyboardType="decimal-pad"
        maxLength={22}
        editable={!budget.busy}
      />

      {budget.mode === 'divide' ? (
        <>
          <Text style={styles.muted}>Enter percentages totaling 100%.</Text>
          {snapshot.envelopes.map((env) => (
            <BudgetField
              key={env.id}
              styles={styles}
              label={`${env.name} (%)`}
              value={budget.percentages[env.id] ?? ''}
              onChangeText={(value) => budget.setPercentage(env.id, value)}
              keyboardType="decimal-pad"
              maxLength={6}
              editable={!budget.busy}
            />
          ))}
          {budget.preview?.ok ? (
            <View style={{ gap: 2 }}>
              <Text style={styles.label}>Preview</Text>
              {budget.preview.data.map((line) => (
                <Text key={line.envelopeId} style={styles.muted}>
                  {
                    snapshot.envelopes.find(
                      (item) => item.id === line.envelopeId
                    )?.name
                  }{' '}
                  ·{' '}
                  {formatMinorToMoney(
                    line.amountMinor,
                    snapshot.selection.currencyCode
                  )}
                </Text>
              ))}
            </View>
          ) : budget.preview ? (
            <Text style={styles.errorText}>{budget.preview.error}</Text>
          ) : null}
        </>
      ) : null}

      <Pressable
        accessibilityRole="button"
        disabled={
          budget.busy ||
          (budget.mode === 'divide' && budget.preview?.ok !== true)
        }
        onPress={() => {
          void budget.saveAllocation();
        }}
        style={({ pressed }) => [
          styles.primaryBtn,
          pressed && styles.pressed,
          (budget.busy ||
            (budget.mode === 'divide' && budget.preview?.ok !== true)) &&
            styles.disabled,
        ]}
      >
        <Text style={styles.primaryBtnText}>
          {budget.mode === 'transfer' ? 'Move allocation' : 'Save allocation'}
        </Text>
      </Pressable>
    </View>
  );
}
