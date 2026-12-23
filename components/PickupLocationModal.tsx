import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { UNIVERSITY_STOPS } from '@/constants/mockData';
import { BusStop } from '@/types/transit';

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
    <Modal visible={visible} animationType="fade" transparent={true}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Ionicons name="location-sharp" size={22} color="#0D9488" />
              <Text style={styles.title}>Select Pickup Point</Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="close" size={22} color="#64748B" />
            </TouchableOpacity>
          </View>

          <Text style={styles.subtitle}>
            Choose your preferred campus bus pickup location to customize ETAs and alerts.
          </Text>

          <FlatList
            data={UNIVERSITY_STOPS}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => {
              const isSelected = item.id === selectedStopId;
              return (
                <TouchableOpacity
                  style={[styles.stopItem, isSelected && styles.stopItemSelected]}
                  onPress={() => {
                    onSelectStop(item);
                    onClose();
                  }}
                  activeOpacity={0.7}
                >
                  <View style={[styles.stopIconBg, isSelected && styles.stopIconBgSelected]}>
                    <Ionicons
                      name={isSelected ? 'checkmark-circle' : 'location-outline'}
                      size={20}
                      color={isSelected ? '#FFFFFF' : '#0D9488'}
                    />
                  </View>
                  <View style={styles.stopTextGroup}>
                    <Text style={[styles.stopName, isSelected && styles.stopNameSelected]}>
                      {item.name}
                    </Text>
                    <Text style={styles.stopAddress}>{item.address}</Text>
                  </View>
                </TouchableOpacity>
              );
            }}
            contentContainerStyle={styles.listContent}
          />
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    maxHeight: 460,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    marginLeft: 8,
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 16,
  },
  listContent: {
    paddingBottom: 8,
  },
  stopItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  stopItemSelected: {
    backgroundColor: '#F0FDFA',
    borderColor: '#0D9488',
  },
  stopIconBg: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#CCFBF1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stopIconBgSelected: {
    backgroundColor: '#0D9488',
  },
  stopTextGroup: {
    flex: 1,
  },
  stopName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B',
  },
  stopNameSelected: {
    color: '#0F766E',
  },
  stopAddress: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
});
