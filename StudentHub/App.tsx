import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';

type Assignment = {
  id: string;
  title: string;
  course: string;
  dueAt: string;
  status?: 'overdue' | 'due-soon' | 'upcoming';
};

export default function App() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadAssignments() {
      try {
        const response = await fetch(
          'http://192.168.1.108:3001/api/assignments'
        );

        if (!response.ok) {
          throw new Error('Could not connect to StudentHub.');
        }

        const data = await response.json();
        setAssignments(Array.isArray(data) ? data : []);
      } catch {
        setError(
          'Could not load assignments. Make sure your backend is running.'
        );
      } finally {
        setLoading(false);
      }
    }

    loadAssignments();
  }, []);

  const dueSoon = assignments.filter(
    (assignment) => assignment.status === 'due-soon'
  ).length;

  const overdue = assignments.filter(
    (assignment) => assignment.status === 'overdue'
  ).length;

  const upcoming = assignments.filter(
    (assignment) => assignment.status === 'upcoming'
  ).length;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>StudentHub</Text>
            <Text style={styles.subtitle}>
              Your school life, organized.
            </Text>
          </View>

          <View style={styles.avatar}>
            <Text style={styles.avatarText}>SH</Text>
          </View>
        </View>

        {/* Welcome */}
        <View style={styles.welcomeCard}>
          <Text style={styles.welcomeLabel}>
            YOUR STUDENT DASHBOARD
          </Text>
          <Text style={styles.welcomeTitle}>Welcome back!</Text>
          <Text style={styles.welcomeDescription}>
            Keep track of assignments, stay organized, and take control
            of your schoolwork.
          </Text>
        </View>

        {/* Assignment overview */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Assignment overview
          </Text>

          <Pressable onPress={() => router.push('/calendar')}>
            <Text style={styles.viewAll}>View calendar →</Text>
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{overdue}</Text>
            <Text style={styles.statLabel}>Overdue</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{dueSoon}</Text>
            <Text style={styles.statLabel}>Due soon</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{upcoming}</Text>
            <Text style={styles.statLabel}>Upcoming</Text>
          </View>
        </View>

        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator size="small" color="#3157D5" />
            <Text style={styles.loadingText}>
              Loading your assignments...
            </Text>
          </View>
        ) : error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>
              Assignments unavailable
            </Text>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : (
          <View style={styles.statusCard}>
            <Text style={styles.statusTitle}>
              You're all caught up with data!
            </Text>
            <Text style={styles.statusDescription}>
              {assignments.length === 0
                ? 'No assignments were returned. Check your Canvas connection or assignment filters.'
                : `${assignments.length} assignment${
                    assignments.length === 1 ? '' : 's'
                  } loaded from your school dashboard.`}
            </Text>
          </View>
        )}

        {/* Quick access */}
        <Text style={styles.sectionTitle}>Quick access</Text>

        <Pressable
          style={({ pressed }) => [
            styles.accessCard,
            pressed && styles.cardPressed,
          ]}
          onPress={() => router.push('/calendar')}
        >
          <View
            style={[
              styles.iconBox,
              { backgroundColor: '#E8EEFF' },
            ]}
          >
            <Text style={styles.accessEmoji}>📅</Text>
          </View>

          <View style={styles.accessTextContainer}>
            <Text style={styles.accessTitle}>Calendar</Text>
            <Text style={styles.accessDescription}>
              View deadlines and assignments in one place.
            </Text>
          </View>

          <Text style={styles.chevron}>›</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.accessCard,
            pressed && styles.cardPressed,
          ]}
          onPress={() => router.push('/notifications')}
        >
          <View
            style={[
              styles.iconBox,
              { backgroundColor: '#FFF0DB' },
            ]}
          >
            <Text style={styles.accessEmoji}>🔔</Text>
          </View>

          <View style={styles.accessTextContainer}>
            <Text style={styles.accessTitle}>Notifications</Text>
            <Text style={styles.accessDescription}>
              Check upcoming deadlines and test reminders.
            </Text>
          </View>

          <Text style={styles.chevron}>›</Text>
        </Pressable>

        {/* NEW: College & Help */}
        <Pressable
          style={({ pressed }) => [
            styles.accessCard,
            styles.helpCard,
            pressed && styles.cardPressed,
          ]}
          onPress={() => router.push('/help')}
        >
          <View
            style={[
              styles.iconBox,
              { backgroundColor: '#E8F7EE' },
            ]}
          >
            <Text style={styles.accessEmoji}>🎓</Text>
          </View>

          <View style={styles.accessTextContainer}>
            <Text style={styles.accessTitle}>College & Help</Text>
            <Text style={styles.accessDescription}>
              Explore college applications, GPA, AP classes,
              SAT/PSAT preparation, and scholarships.
            </Text>
          </View>

          <Text style={styles.chevron}>›</Text>
        </Pressable>

        {/* Student tip */}
        <View style={styles.tipCard}>
          <Text style={styles.tipTitle}>💡 Student tip</Text>
          <Text style={styles.tipText}>
            Check your deadlines regularly and break bigger assignments
            into smaller tasks.
          </Text>
        </View>

        <Text style={styles.footer}>
          StudentHub · Stay organized. Stay supported.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FC',
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 52,
    paddingBottom: 36,
    maxWidth: 850,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 26,
  },
  brand: {
    fontSize: 29,
    fontWeight: '800',
    color: '#202C50',
    letterSpacing: -0.8,
  },
  subtitle: {
    fontSize: 14,
    color: '#737D96',
    marginTop: 4,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: '#3157D5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  welcomeCard: {
    backgroundColor: '#3157D5',
    borderRadius: 22,
    padding: 25,
    marginBottom: 27,
  },
  welcomeLabel: {
    color: '#DCE5FF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 12,
  },
  welcomeTitle: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: '800',
    marginBottom: 10,
  },
  welcomeDescription: {
    color: '#EDF1FF',
    fontSize: 15,
    lineHeight: 23,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    color: '#202C50',
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 15,
  },
  viewAll: {
    color: '#3157D5',
    fontSize: 13,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 17,
  },
  statCard: {
    flex: 1,
    minWidth: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#E9EDF6',
  },
  statNumber: {
    fontSize: 27,
    fontWeight: '800',
    color: '#202C50',
    marginBottom: 5,
  },
  statLabel: {
    color: '#737D96',
    fontSize: 12,
    fontWeight: '600',
  },
  loading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 15,
    marginBottom: 25,
  },
  loadingText: {
    color: '#737D96',
    fontSize: 13,
  },
  errorCard: {
    backgroundColor: '#FFF0F0',
    borderRadius: 15,
    padding: 17,
    marginBottom: 25,
  },
  errorTitle: {
    color: '#A52C37',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 5,
  },
  errorText: {
    color: '#7C3B43',
    fontSize: 13,
    lineHeight: 20,
  },
  statusCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E9EDF6',
    borderRadius: 15,
    padding: 17,
    marginBottom: 25,
  },
  statusTitle: {
    color: '#202C50',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 6,
  },
  statusDescription: {
    color: '#737D96',
    fontSize: 13,
    lineHeight: 20,
  },
  accessCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 13,
    borderWidth: 1,
    borderColor: '#E9EDF6',
    gap: 13,
  },
  helpCard: {
    borderColor: '#CFE8D8',
  },
  cardPressed: {
    opacity: 0.75,
  },
  iconBox: {
    width: 49,
    height: 49,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accessEmoji: {
    fontSize: 23,
  },
  accessTextContainer: {
    flex: 1,
  },
  accessTitle: {
    color: '#202C50',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 5,
  },
  accessDescription: {
    color: '#737D96',
    fontSize: 12,
    lineHeight: 18,
  },
  chevron: {
    fontSize: 27,
    color: '#9AA4BB',
    paddingHorizontal: 3,
  },
  tipCard: {
    backgroundColor: '#EAF7F0',
    borderRadius: 17,
    padding: 19,
    marginTop: 12,
  },
  tipTitle: {
    color: '#226B4A',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 8,
  },
  tipText: {
    color: '#386C54',
    fontSize: 13,
    lineHeight: 21,
  },
  footer: {
    color: '#929BB0',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 28,
  },
});