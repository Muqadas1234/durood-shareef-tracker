import React from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps } from 'react-native';
import { Colors } from '@/constants/colors';

interface InputProps extends TextInputProps {
  label: string;
}

export function Input({ label, style, ...props }: InputProps) {
  const renderLabel = () => {
    const match = label.match(/^(.*?)\s*(\(.*?\))\s*(\*?)$/);
    if (match) {
      const [, mainText, hintText, required] = match;
      return (
        <Text style={styles.label}>
          {mainText}
          <Text style={styles.hintLabel}> {hintText}</Text>
          {required ? <Text style={styles.label}> {required}</Text> : null}
        </Text>
      );
    }
    return <Text style={styles.label}>{label}</Text>;
  };

  return (
    <View style={styles.container}>
      {renderLabel()}
      <TextInput
        style={[styles.input, style]}
        placeholderTextColor={Colors.slate400}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primaryDark,
    marginBottom: 6,
  },
  hintLabel: {
    fontSize: 9.5,
    fontWeight: '500',
    color: Colors.slate400,
  },
  input: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: 'rgba(5,150,105,0.2)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: Colors.slate800,
  },
});

