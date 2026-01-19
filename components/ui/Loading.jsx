import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { GlobalStyles } from '../../constants/Styles';
import { Colors } from '../../constants/Colors';

const Loading = () => {
  return (
    <View style={GlobalStyles.centerContainer}>
      <ActivityIndicator size="large" color={Colors.primary} />
    </View>
  );
};

export default Loading;