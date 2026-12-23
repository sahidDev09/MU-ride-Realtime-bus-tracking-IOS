import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { C, T } from '@/constants/design';

// react-native-maps has no web build; the live map runs on iOS and Android only.
export const LiveTrackerMap: React.FC<Record<string, unknown>> = () => (
  <View style={styles.box}>
    <Text style={T.small}>The live map is available in the mobile app.</Text>
  </View>
);

const styles = StyleSheet.create({
  box: { ...StyleSheet.absoluteFill, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
});
