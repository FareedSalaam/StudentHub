
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getAssignments } from '../../lib/api';

type Assignment = {
  id: string | number;
  title: string;
  course: string;
  dueAt: string | null;
  points?: number | null;
  submitted?: boolean;
  published?: boolean;
  status: 'overdue' | 'due-soon' | 'upcoming';
};

export default function CalendarScreen() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadAssignments = useCallback(async () => {
    setError('');

    try {
      const data = await getAssignments();

      if (!Array.isArray(data)) {
        throw new Error('Unexpected response from the server.');
      }

      setAssignments(data);
    } catch (err) {
      console.error('Calendar assignments error:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Could not load assignments.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  const formatDueDate = (dueAt: string | null) => {
    if (!dueAt) return 'No due date';

    const date = new Date(dueAt);

    if (Number.isNaN(date.getTime())) {
      return 'Due date unavailable';
    }

    return date.toLocaleString([], {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const overdueCount = assignments.filter(
    (item) => item.status === 'overdue'
  ).length;

  const dueSoonCount = assignments.filter(
    (item) => item.status === 'due-soon'
  ).length;

  const upcomingCount = assignments.filter(
    (item) => item.status === 'upcoming'
  ).length;

  const getStatusLabel = (status: Assignment['status']) => {
    if (status === 'overdue') return 'OVERDUE';
    if (status === 'due-soon') return 'DUE SOON';
    return 'UPCOMING';
  };

  const getStatusStyle = (status: Assignment['status']) => {
    if (status === 'overdue') return styles.overdueText;
    if (status === 'due-soon') return styles.dueSoonText;
    return styles.upcomingText;
  };

  return (
    <SafeAreaView
      style={styles.container}
      edges={['left', 'right', 'bottom']}
    >
      <View style={styles.header}>
        <Text style={styles.title}>My Calendar</Text>

        <Text style={styles.subtitle}>
          Stay on top of your assignments and deadlines.
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color="#3157D5"
          />

          <Text style={styles.message}>
            Loading your assignments...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.error}>{error}</Text>

          <Pressable
            style={styles.button}
            onPress={() => {
              setLoading(true);
              loadAssignments();
            }}
          >
            <Text style={styles.buttonText}>
              Try again
            </Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={assignments}
          keyExtractor={(item, index) =>
            `${item.id}-${index}`
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadAssignments();
              }}
            />
          }
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View>
              <Text style={styles.sectionTitle}>
                Assignment overview
              </Text>

              <View style={styles.statsRow}>
                <View style={styles.statCard}>
                  <Text
                    style={[
                      styles.statNumber,
                      styles.overdueText,
                    ]}
                  >
                    {overdueCount}
                  </Text>

                  <Text style={styles.statLabel}>
                    Overdue
                  </Text>
                </View>

                <View style={styles.statCard}>
                  <Text
                    style={[
                      styles.statNumber,
                      styles.dueSoonText,
                    ]}
                  >
                    {dueSoonCount}
                  </Text>

                  <Text style={styles.statLabel}>
                    Due soon
                  </Text>
                </View>

                <View style={styles.statCard}>
                  <Text
                    style={[
                      styles.statNumber,
                      styles.upcomingText,
                    ]}
                  >
                    {upcomingCount}
                  </Text>

                  <Text style={styles.statLabel}>
                    Upcoming
                  </Text>
                </View>
              </View>

              <Text style={styles.sectionTitle}>
                Your assignments ({assignments.length})
              </Text>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>
                You're all caught up!
              </Text>

              <Text style={styles.message}>
                No published, unsubmitted assignments
                with due dates were returned by Canvas.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.assignmentCard}>
              <View
                style={[
                  styles.dateMarker,
                  item.status === 'overdue' &&
                    styles.overdueMarker,
                  item.status === 'due-soon' &&
                    styles.dueSoonMarker,
                ]}
              />

              <View style={styles.assignmentInfo}>
                <Text
                  style={[
                    styles.statusLabel,
                    getStatusStyle(item.status),
                  ]}
                >
                  {getStatusLabel(item.status)}
                </Text>

                <Text style={styles.assignmentTitle}>
                  {item.title}
                </Text>

                <Text style={styles.course}>
                  {item.course || 'Course'}
                </Text>

                <Text style={styles.dueDate}>
                  Due {formatDueDate(item.dueAt)}
                </Text>

                {item.points != null && (
                  <Text style={styles.points}>
                    {item.points} points
                  </Text>
                )}
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FC',
  },

  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 20,
  },

  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#172033',
  },

  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 6,
    lineHeight: 21,
  },

  list: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#172033',
    marginBottom: 14,
    marginTop: 8,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },

  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 20,
    paddingHorizontal: 8,
    alignItems: 'center',
  },

  statNumber: {
    fontSize: 28,
    fontWeight: '800',
  },

  statLabel: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 5,
  },

  assignmentCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 12,
    alignItems: 'stretch',
  },

  dateMarker: {
    width: 4,
    borderRadius: 4,
    backgroundColor: '#3157D5',
    marginRight: 14,
  },

  overdueMarker: {
    backgroundColor: '#DC2626',
  },

  dueSoonMarker: {
    backgroundColor: '#D97706',
  },

  assignmentInfo: {
    flex: 1,
  },

  statusLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
    marginBottom: 7,
  },

  overdueText: {
    color: '#DC2626',
  },

  dueSoonText: {
    color: '#D97706',
  },

  upcomingText: {
    color: '#3157D5',
  },

  assignmentTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#172033',
  },

  course: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 5,
  },

  dueDate: {
    fontSize: 13,
    color: '#475569',
    marginTop: 9,
  },

  points: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 5,
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },

  message: {
    color: '#64748B',
    fontSize: 14,
    marginTop: 10,
    textAlign: 'center',
    lineHeight: 21,
  },

  error: {
    color: '#B91C1C',
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 16,
  },

  button: {
    backgroundColor: '#3157D5',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 12,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  emptyCard: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#172033',
    textAlign: 'center',
  },
});