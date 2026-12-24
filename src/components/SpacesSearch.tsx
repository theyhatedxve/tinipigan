import { Pressable, Text, TextInput, View } from 'react-native';
import { Search, X } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import { scaleFontSize } from '../styles/theme';

type Props = { query: string | null; onChange: (value: string | null) => void };

export function SpacesSearch({ query, onChange }: Props) {
  const { palette, preferences } = usePreferences();
  const open = query !== null;
  const Icon = open ? X : Search;

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      {open ? (
        <TextInput
          autoFocus
          accessibilityLabel="Search spaces"
          placeholder="Search spaces"
          placeholderTextColor={palette.muted}
          autoCorrect={false}
          returnKeyType="search"
          value={query}
          onChangeText={onChange}
          style={{
            flex: 1, color: palette.text, minHeight: 44, paddingHorizontal: 12,
            borderRadius: 12, borderWidth: 1, borderColor: palette.primary,
            fontSize: scaleFontSize(14, preferences.largeText),
          }}
        />
      ) : (
        <Text style={{
          flex: 1, paddingLeft: 10, fontWeight: '800', letterSpacing: 1.2,
          color: palette.muted, fontSize: scaleFontSize(10, preferences.largeText),
        }}>SPACES</Text>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={open ? 'Close search' : 'Search spaces'}
        accessibilityState={{ expanded: open }}
        onPress={() => onChange(open ? null : '')}
        style={({ pressed }) => ({
          width: 44, height: 44, alignItems: 'center', justifyContent: 'center',
          opacity: pressed ? 0.6 : 1,
        })}
      >
        <Icon size={19} color={palette.primary} />
      </Pressable>
    </View>
  );
}
