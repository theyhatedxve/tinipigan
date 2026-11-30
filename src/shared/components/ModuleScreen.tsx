
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../../design/tokens/theme';
import { SectionHeader } from './SectionHeader';

type ModuleScreenProps = {
  title: string;
  description: string;
};

export function ModuleScreen({
  title,
  description,
}: ModuleScreenProps) {
  return (
    <SafeAreaView style={styles.container}>
      <SectionHeader title={title} subtitle={description} />
      <View style={styles.emptyState}>
        <Text style={styles.emoji}>💜</Text>
        <Text style={styles.message}>
          Your {title.toLowerCase()} space is coming soon.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 40 },
  message: {
    marginTop: spacing.lg,
    color: colors.muted,
    textAlign: 'center',
    fontSize: 15,
  },
});
