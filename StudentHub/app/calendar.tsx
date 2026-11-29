
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';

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
      const response = await fetch(
        'http://192.168.1.108:3001/api/assignments'
      );

      if (!response.ok) {
        throw new Error('Unable to load assignments.');
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error('Unexpected response from the server.');
      }

      setAssignments(data);
    } catch (err) {
      console.error('Calendar assignments error:', err);
      setError(
        'Could not load assignments. Make sure your backend is running.'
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
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>‹ Back</Text>
        </Pressable>

        <Text style={styles.title}>My Calendar</Text>
        <Text style={styles.subtitle}>
          Stay on top of your assignments and deadlines.
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#5856D6" />
          <Text style={styles.message}>
            Loading your assignments...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.error}>{error}</Text>
          <Pressable
            style={styles.button}
            onPress={loadAssignments}
          >
            <Text style={styles.buttonText}>Try again</Text>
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
          ListHeaderComponent={
            <View>
              <Text style={styles.sectionTitle}>
                Assignment overview
              </Text>

              <View style={styles.statsRow}>
                <View style={styles.statCard}>
                  <Text style={styles.overdueText}>
                    {overdueCount}
                  </Text>
                  <Text style={styles.statLabel}>Overdue</Text>
                </View>

                <View style={styles.statCard}>
                  <Text style={styles.dueSoonText}>
                    {dueSoonCount}
                  </Text>
                  <Text style={styles.statLabel}>Due soon</Text>
                </View>

                <View style={styles.statCard}>
                  <Text style={styles.upcomingText}>
                    {upcomingCount}
                  </Text>
                  <Text style={styles.statLabel}>Upcoming</Text>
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
                No published, unsubmitted assignments with due dates
                were returned by Canvas.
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
    backgroundColor: '#F7F8FC',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 20,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 18,
  },
  backText: {
    color: '#5856D6',
    fontSize: 16,
    fontWeight: '600',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#20243A',
  },
  subtitle: {
    fontSize: 15,
    color: '#777B90',
    marginTop: 6,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#20243A',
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
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  statLabel: {
    color: '#686D82',
    fontSize: 12,
    marginTop: 5,
  },
  assignmentCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    alignItems: 'stretch',
  },
  dateMarker: {
    width: 4,
    borderRadius: 4,
    backgroundColor: '#5856D6',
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
    color: '#5856D6',
  },
  assignmentTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#20243A',
  },
  course: {
    fontSize: 13,
    color: '#686D82',
    marginTop: 5,
  },
  dueDate: {
    fontSize: 13,
    color: '#686D82',
    marginTop: 9,
  },
  points: {
    fontSize: 12,
    color: '#777B90',
    marginTop: 5,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  message: {
    color: '#777B90',
    fontSize: 14,
    marginTop: 10,
    textAlign: 'center',
    lineHeight: 21,
  },
  error: {
    color: '#B42318',
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#5856D6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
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
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#20243A',
    textAlign: 'center',
  },
});
