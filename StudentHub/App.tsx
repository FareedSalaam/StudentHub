import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router, useFocusEffect } from 'expo-router';

import {
  getAssignments,
  getProfile,
  Assignment,
  Profile,
} from './lib/api';
import { getReminderGeneration, syncReminders } from './lib/reminders';

const statusColors = {
  overdue: '#DC2626',
  'due-soon': '#D97706',
  upcoming: '#3157D5',
};

const statusLabels = {
  overdue: 'Overdue',
  'due-soon': 'Due soon',
  upcoming: 'Upcoming',
};

function formatDate(value: string | null) {
  if (!value) return 'No deadline';

  return new Date(value).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function App() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const requestId = useRef(0);

  const loadDashboard = useCallback(async () => {
    const session = getReminderGeneration();
    const request = ++requestId.current;
    const isCurrent = () => request === requestId.current && session === getReminderGeneration();
    setError('');

    try {
      const [student, data] = await Promise.all([
        getProfile(),
        getAssignments(),
      ]);

      if (!isCurrent()) return;
      setProfile(student);
      setAssignments(data);

      void syncReminders(data, session).catch(() => {
        // Reminder errors must not prevent the dashboard from loading.
      });
    } catch (err) {
      if (!isCurrent()) return;
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load your dashboard.'
      );
    } finally {
      if (isCurrent()) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [loadDashboard])
  );

  const refresh = () => {
    setRefreshing(true);
    loadDashboard();
  };

  const firstName =
    profile?.name?.split(' ')[0] || 'student';

  const initials = profile?.name
    ?.split(' ')
    .slice(0, 2)
    .map((name) => name[0])
    .join('')
    .toUpperCase() || 'SH';

  const overdue = assignments.filter(
    (a) => a.status === 'overdue'
  ).length;

  const dueSoon = assignments.filter(
    (a) => a.status === 'due-soon'
  ).length;

  const upcoming = assignments.filter(
    (a) => a.status === 'upcoming'
  ).length;

  const nextAssignments = assignments
    .filter((a) => a.status !== 'overdue' && !a.locked)
    .sort(
      (a, b) =>
        new Date(a.dueAt || '').getTime() -
        new Date(b.dueAt || '').getTime()
    )
    .slice(0, 4);

  const quickLinks = [
    {
      title: 'Calendar',
      description: 'View assignments and deadlines.',
      icon: '📅',
      background: '#E9EEFF',
      route: '/calendar' as const,
    },
    {
      title: 'Notifications',
      description: 'Manage assignment reminders.',
      icon: '🔔',
      background: '#FFF0DB',
      route: '/notifications' as const,
    },
    {
      title: 'Student Resources',
      description: 'College, academics, and student support.',
      icon: '🎓',
      background: '#E8F7EE',
      route: '/help' as const,
    },
  ];

  return (
    <SafeAreaView
      style={styles.container}
      edges={['left', 'right', 'bottom']}
    >
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor="#3157D5"
          />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.date}>
              {new Date().toLocaleDateString(undefined, {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
            </Text>

            <Text style={styles.heading}>
              Your dashboard
            </Text>
          </View>

          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {initials}
            </Text>
          </View>
        </View>

        <View style={styles.welcomeCard}>
          <Text style={styles.welcomeLabel}>
            YOUR STUDENT WORKSPACE
          </Text>

          <Text style={styles.welcomeTitle}>
            Welcome back, {firstName}!
          </Text>

          <Text style={styles.welcomeDescription}>
            Stay organized, manage your deadlines, and
            make the most of your school experience.
          </Text>

          <Pressable
            style={styles.welcomeButton}
            onPress={() => router.push('/calendar')}
          >
            <Text style={styles.welcomeButtonText}>
              View assignments →
            </Text>
          </Pressable>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Assignment overview
          </Text>

          <Pressable onPress={refresh}>
            <Text style={styles.link}>Refresh</Text>
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          {[
            {
              label: 'Overdue',
              count: overdue,
              color: '#DC2626',
              background: '#FEF2F2',
            },
            {
              label: 'Due soon',
              count: dueSoon,
              color: '#D97706',
              background: '#FFFBEB',
            },
            {
              label: 'Upcoming',
              count: upcoming,
              color: '#3157D5',
              background: '#EEF2FF',
            },
          ].map((stat) => (
            <Pressable
              key={stat.label}
              style={styles.statCard}
              onPress={() => router.push('/calendar')}
            >
              <View
                style={[
                  styles.statIndicator,
                  { backgroundColor: stat.background },
                ]}
              >
                <View
                  style={[
                    styles.dot,
                    { backgroundColor: stat.color },
                  ]}
                />
              </View>

              <Text
                style={[
                  styles.statNumber,
                  { color: stat.color },
                ]}
              >
                {loading || error ? '—' : stat.count}
              </Text>

              <Text style={styles.statLabel}>
                {stat.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Upcoming deadlines
          </Text>

          <Pressable
            onPress={() => router.push('/calendar')}
          >
            <Text style={styles.link}>View all →</Text>
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.messageCard}>
            <ActivityIndicator color="#3157D5" />
            <Text style={styles.messageText}>
              Loading your assignments...
            </Text>
          </View>
        ) : error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>
              Unable to load dashboard
            </Text>

            <Text style={styles.errorText}>
              {error}
            </Text>

            <Pressable
              style={styles.retryButton}
              onPress={refresh}
            >
              <Text style={styles.retryText}>
                Try again
              </Text>
            </Pressable>
          </View>
        ) : nextAssignments.length === 0 ? (
          <View style={styles.messageCard}>
            <Text style={styles.emptyTitle}>
              No upcoming deadlines
            </Text>

            <Text style={styles.messageText}>
              {overdue > 0
                ? `You still have ${overdue} overdue assignments. Check your calendar.`
                : 'No upcoming assignments were returned by Canvas.'}
            </Text>
          </View>
        ) : (
          <View style={styles.assignmentList}>
            {nextAssignments.map((assignment) => (
              <Pressable
                key={assignment.id}
                style={styles.assignmentCard}
                onPress={() => router.push('/calendar')}
              >
                <View
                  style={[
                    styles.assignmentIndicator,
                    {
                      backgroundColor:
                        statusColors[assignment.status],
                    },
                  ]}
                />

                <View style={styles.assignmentContent}>
                  <Text
                    style={styles.courseName}
                    numberOfLines={1}
                  >
                    {assignment.course}
                  </Text>

                  <Text style={styles.assignmentTitle}>
                    {assignment.title}
                  </Text>

                  <Text style={styles.deadline}>
                    {formatDate(assignment.dueAt)}
                  </Text>

                  <Text
                    style={[
                      styles.assignmentStatus,
                      {
                        color:
                          statusColors[assignment.status],
                      },
                    ]}
                  >
                    {statusLabels[assignment.status]}
                  </Text>
                </View>

                <Text style={styles.chevron}>›</Text>
              </Pressable>
            ))}
          </View>
        )}

        <Text style={styles.sectionTitle}>
          Quick access
        </Text>

        {quickLinks.map((item) => (
          <Pressable
            key={item.title}
            style={({ pressed }) => [
              styles.accessCard,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push(item.route)}
          >
            <View
              style={[
                styles.iconBox,
                { backgroundColor: item.background },
              ]}
            >
              <Text style={styles.iconText}>
                {item.icon}
              </Text>
            </View>

            <View style={styles.accessContent}>
              <Text style={styles.accessTitle}>
                {item.title}
              </Text>

              <Text style={styles.accessDescription}>
                {item.description}
              </Text>
            </View>

            <Text style={styles.chevron}>›</Text>
          </Pressable>
        ))}

        <View style={styles.tipCard}>
          <Text style={styles.tipTitle}>
            💡 Student tip
          </Text>

          <Text style={styles.tipText}>
            Break larger assignments into smaller tasks
            and review your upcoming deadlines at the
            beginning of each week.
          </Text>
        </View>

        <Text style={styles.footer}>
          StudentHub · Stay organized. Stay supported.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FC',
  },

  content: {
    padding: 20,
    paddingBottom: 36,
    maxWidth: 850,
    width: '100%',
    alignSelf: 'center',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
    gap: 12,
  },

  headerText: {
    flex: 1,
  },

  date: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    marginBottom: 5,
  },

  heading: {
    fontSize: 27,
    color: '#172033',
    fontWeight: '800',
    letterSpacing: -0.7,
  },

  avatar: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: '#E9EEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    color: '#3157D5',
    fontSize: 16,
    fontWeight: '800',
  },

  welcomeCard: {
    backgroundColor: '#3157D5',
    borderRadius: 22,
    padding: 24,
    marginBottom: 26,
  },

  welcomeLabel: {
    color: '#DCE5FF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 12,
  },

  welcomeTitle: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '800',
    marginBottom: 10,
  },

  welcomeDescription: {
    color: '#EDF1FF',
    fontSize: 14,
    lineHeight: 22,
  },

  welcomeButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 11,
    marginTop: 20,
  },

  welcomeButtonText: {
    color: '#3157D5',
    fontWeight: '700',
    fontSize: 12,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#172033',
    marginBottom: 8,
  },

  link: {
    color: '#3157D5',
    fontSize: 12,
    fontWeight: '700',
  },

  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 26,
  },

  statCard: {
    flex: 1,
    minWidth: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  statIndicator: {
    width: 27,
    height: 27,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },

  statNumber: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 4,
  },

  statLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },

  assignmentList: {
    gap: 10,
    marginBottom: 26,
  },

  assignmentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    gap: 12,
  },

  assignmentIndicator: {
    width: 4,
    alignSelf: 'stretch',
    borderRadius: 3,
  },

  assignmentContent: {
    flex: 1,
  },

  courseName: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
    marginBottom: 5,
  },

  assignmentTitle: {
    color: '#172033',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
  },

  deadline: {
    color: '#64748B',
    fontSize: 12,
  },

  assignmentStatus: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 7,
  },

  messageCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
    marginBottom: 26,
  },

  messageText: {
    color: '#64748B',
    fontSize: 13,
    lineHeight: 20,
  },

  emptyTitle: {
    color: '#172033',
    fontSize: 15,
    fontWeight: '700',
  },

  errorCard: {
    backgroundColor: '#FEF2F2',
    borderRadius: 15,
    padding: 18,
    marginBottom: 26,
  },

  errorTitle: {
    color: '#B91C1C',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 7,
  },

  errorText: {
    color: '#991B1B',
    fontSize: 13,
    lineHeight: 20,
  },

  retryButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 9,
    padding: 10,
    marginTop: 12,
  },

  retryText: {
    color: '#B91C1C',
    fontWeight: '700',
    fontSize: 12,
  },

  accessCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    gap: 12,
    marginBottom: 11,
  },

  pressed: {
    opacity: 0.7,
  },

  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconText: {
    fontSize: 21,
  },

  accessContent: {
    flex: 1,
  },

  accessTitle: {
    color: '#172033',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 5,
  },

  accessDescription: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 18,
  },

  chevron: {
    color: '#94A3B8',
    fontSize: 25,
  },

  tipCard: {
    backgroundColor: '#E8F7EE',
    borderRadius: 16,
    padding: 18,
    marginTop: 12,
  },

  tipTitle: {
    color: '#226B4A',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 8,
  },

  tipText: {
    color: '#386C54',
    fontSize: 13,
    lineHeight: 21,
  },

  footer: {
    color: '#94A3B8',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 26,
  },
});
