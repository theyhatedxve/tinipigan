import { useMemo } from 'react';
import { Text, View } from 'react-native';
import { usePreferences } from '../context/PreferencesContext';
import { getSectionHeaderStyles } from '../styles/components.styles';

export type SectionHeaderProps = {
  title: string;
  subtitle?: string;
};

export function SectionHeader({ title, subtitle }: SectionHeaderProps) {
  const { palette } = usePreferences();
  const styles = useMemo(() => getSectionHeaderStyles(palette), [palette]);

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}
