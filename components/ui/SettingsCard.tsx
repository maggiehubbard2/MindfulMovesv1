import { useTheme } from '@/context/ThemeContext';
import React from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

type SettingsCardProps = ViewProps & {
  children: React.ReactNode;
};

export default function SettingsCard({ children, style, ...rest }: SettingsCardProps) {
  const { colors } = useTheme();
  const rows = React.Children.toArray(children).filter(Boolean);

  return (
    <View
      style={[styles.card, { backgroundColor: colors.card }, style]}
      {...rest}
    >
      {rows.map((row, index) => (
        <React.Fragment key={index}>
          {index > 0 ? (
            <View style={[styles.divider, { backgroundColor: colors.hairline }]} />
          ) : null}
          {row}
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    marginLeft: 16,
  },
});
