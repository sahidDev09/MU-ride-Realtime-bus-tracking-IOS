import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { UNIVERSITY_STOPS } from '@/constants/mockData';
import { BusStop } from '@/types/transit';
import { Sheet } from './ui/Sheet';
import { Tap } from './ui/Tap';
import { C, R, S } from '@/constants/design';

interface PickupLocationModalProps {
  visible: boolean;
  onClose: () => void;
  selectedStopId: string;
  onSelectStop: (stop: BusStop) => void;
}

export const PickupLocationModal: React.FC<PickupLocationModalProps> = ({
  visible,
  onClose,
  selectedStopId,
  onSelectStop,
}) => {
  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title="Pick-up stop"
      subtitle="Arrival times and alerts follow this stop."
    >
      <FlatList
        data={UNIVERSITY_STOPS}
        keyExtractor={(item) => item.id}
        style={styles.list}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        renderItem={({ item }) => {
          const on = item.id === selectedStopId;
          return (
            <Tap
              haptic
              depth={0.985}
              style={[styles.row, on && styles.rowOn]}
              onPress={() => {
                onSelectStop(item);
                onClose();
              }}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${item.name}, ${item.address}`}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.name, on && { color: C.accentDeep }]}>{item.name}</Text>
                <Text style={styles.addr}>{item.address}</Text>
              </View>
              <View style={[styles.radio, on && styles.radioOn]}>
                {on && <Ionicons name="checkmark" size={16} color={C.onAccent} />}
              </View>
            </Tap>
          );
        }}
      />
    </Sheet>
  );
};

const styles = StyleSheet.create({
  list: { flexGrow: 0 },
  sep: { height: S.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 60,
    paddingHorizontal: S.md,
    paddingVertical: S.sm,
    borderRadius: R.control,
    gap: S.md,
  },
  rowOn: { backgroundColor: C.mint },
  name: { fontSize: 16, fontWeight: '600', color: C.ink },
  addr: { fontSize: 14, color: C.muted, marginTop: 1 },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: C.ruleStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { backgroundColor: C.accent, borderColor: C.accent },
});
