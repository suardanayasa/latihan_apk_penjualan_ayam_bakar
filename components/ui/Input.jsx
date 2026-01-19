import React from 'react';
import { TextInput, StyleSheet } from 'react-native';
import { Colors } from '../../constants/Colors';

const Input = ({ placeholder, value, onChangeText, secureTextEntry, keyboardType, style, ...props }) => {
  return (
    <TextInput
      style={[styles.input, style]}
      placeholder={placeholder}
      placeholderTextColor={Colors.textSecondary}
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
      keyboardType={keyboardType}
      autoCapitalize="none"
      {...props}
    />
  );
};

const styles = StyleSheet.create({
  input: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
    backgroundColor: Colors.background,
    fontSize: 16,
    color: Colors.text,
  },
});

export default Input;