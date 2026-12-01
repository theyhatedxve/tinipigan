import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { moduleScreenStyles as styles } from '../styles/components.styles';
import { SectionHeader } from './SectionHeader';

export type ModuleScreenProps = {
  title: string;
  description: string;
};

export function ModuleScreen({ title, description }: ModuleScreenProps) {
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
