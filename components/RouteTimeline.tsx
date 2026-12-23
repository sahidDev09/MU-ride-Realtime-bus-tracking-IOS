import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BusTimelineItem } from '@/types/transit';

interface RouteTimelineProps {
  timeline: BusTimelineItem[];
  selectedStopId?: string;
}

export const RouteTimeline: React.FC<RouteTimelineProps> = ({
  timeline,
  selectedStopId,
}) => {
  return (
    <View style={styles.container}>
      {timeline.map((item, index) => {
        const isFirst = index === 0;
        const isLast = index === timeline.length - 1;
        const isUserStop = item.stopId === selectedStopId;

        // Dot status styling
        let dotColor = '#94A3B8';
        let iconName: keyof typeof Ionicons.glyphMap = 'ellipse';
        
        if (item.status === 'completed') {
          dotColor = '#10B981'; // Completed / Passed
          iconName = 'checkmark-circle';
        } else if (item.status === 'current') {
          dotColor = '#0D9488'; // Currently approaching
          iconName = 'radio-button-on';
        } else if (isUserStop) {
          dotColor = '#F59E0B'; // User stop highlight
          iconName = 'location';
        }

        return (
          <View key={item.stopId} style={styles.timelineRow}>
            {/* Left Column: Scheduled / Estimated Time */}
            <View style={styles.timeCol}>
              <Text style={[styles.timeText, isUserStop && styles.userTimeText]}>
                {item.estimatedTime}
              </Text>
              {item.scheduledTime !== item.estimatedTime && (
                <Text style={styles.scheduledTimeText}>Sched: {item.scheduledTime}</Text>
              )}
            </View>

            {/* Middle Column: Line and Dot */}
            <View style={styles.nodeCol}>
              {!isFirst && <View style={[styles.line, item.status === 'completed' && styles.lineCompleted]} />}
              <View style={[styles.dotContainer, { borderColor: dotColor }]}>
                <Ionicons name={iconName} size={isUserStop ? 16 : 14} color={dotColor} />
              </View>
              {!isLast && <View style={[styles.line, item.status === 'completed' && styles.lineCompleted]} />}
            </View>

            {/* Right Column: Stop Name and Badge */}
            <View style={[styles.infoCol, isUserStop && styles.userStopInfo]}>
              <View style={styles.stopHeader}>
                <Text style={[styles.stopName, isUserStop && styles.userStopName]}>
                  {item.stopName}
                </Text>
                {isUserStop && (
                  <View style={styles.userBadge}>
                    <Text style={styles.userBadgeText}>Your Stop</Text>
                  </View>
                )}
                {isLast && (
                  <View style={styles.campusBadge}>
                    <Text style={styles.campusBadgeText}>Destination</Text>
                  </View>
                )}
              </View>
              
              {item.status === 'current' && (
                <Text style={styles.currentStatusText}>🚍 Bus is approaching this stop</Text>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
  },
  timeCol: {
    width: 76,
    alignItems: 'flex-end',
    paddingRight: 10,
  },
  timeText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  userTimeText: {
    color: '#0D9488',
    fontWeight: '800',
  },
  scheduledTimeText: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 2,
  },
  nodeCol: {
    alignItems: 'center',
    width: 24,
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: '#E2E8F0',
  },
  lineCompleted: {
    backgroundColor: '#10B981',
  },
  dotContainer: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    marginVertical: 2,
  },
  infoCol: {
    flex: 1,
    paddingLeft: 12,
    paddingVertical: 6,
    justifyContent: 'center',
  },
  userStopInfo: {
    backgroundColor: '#F0FDFA',
    borderRadius: 10,
    paddingRight: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#0D9488',
    marginLeft: 6,
  },
  stopHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  stopName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
  },
  userStopName: {
    color: '#0D9488',
    fontWeight: '700',
  },
  userBadge: {
    backgroundColor: '#CCFBF1',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  userBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0F766E',
  },
  campusBadge: {
    backgroundColor: '#E0E7FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  campusBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#4338CA',
  },
  currentStatusText: {
    fontSize: 11,
    color: '#0D9488',
    marginTop: 2,
    fontWeight: '500',
  },
});
