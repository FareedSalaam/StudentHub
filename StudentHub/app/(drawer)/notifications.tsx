
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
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
  locked?: boolean;
  status?: 'overdue' | 'due-soon' | 'upcoming';
};

type AlertType = 'overdue' | 'due-soon' | 'upcoming';

type AlertItem = {
  id: string;
  title: string;
  message: string;
  type: AlertType;
  due: number;
};

const HOUR = 60 * 60 * 1000;
const CHANNEL_ID = 'studenthub-deadlines';

const alertColors = {
  overdue: '#DC2626',
  'due-soon': '#D97706',
  upcoming: '#3157D5',
};

const alertLabels = {
  overdue: 'OVERDUE',
  'due-soon': 'DUE SOON',
  upcoming: 'UPCOMING',
};

async function prepareNativeNotifications() {
  const Notifications = await import('expo-notifications');

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(
      CHANNEL_ID,
      {
        name: 'Assignment deadlines',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
      }
    );
  }

  return Notifications;
}

async function syncReminders(assignments: Assignment[]) {
  if (Platform.OS === 'web') return 0;

  const Notifications = await prepareNativeNotifications();
  const permission = await Notifications.getPermissionsAsync();

  if (!permission.granted) return 0;

  const now = Date.now();

  const reminders = assignments
    .filter((item) =>
      item.dueAt && !item.submitted && !item.locked
    )
    .flatMap((item) => {
      const due = new Date(item.dueAt!).getTime();

      if (!Number.isFinite(due)) return [];

      return [24, 1].map((hours) => ({
        date: due - hours * HOUR,
        hours,
        assignment: item,
      }));
    })
    .filter((item) => item.date > now + 5000)
    .sort((a, b) => a.date - b.date)
    .slice(0, 60);

  const existing =
    await Notifications.getAllScheduledNotificationsAsync();

  for (const notification of existing) {
    if (
      notification.content.data?.source ===
      'studenthub-deadline'
    ) {
      await Notifications.cancelScheduledNotificationAsync(
        notification.identifier
      );
    }
  }

  for (const reminder of reminders) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'StudentHub · Deadline approaching',
        body:
          reminder.hours === 24
            ? 'An assignment is due in 24 hours.'
            : 'An assignment is due in 1 hour.',
        sound: true,
        data: {
          source: 'studenthub-deadline',
          assignmentId: String(reminder.assignment.id),
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(reminder.date),
        ...(Platform.OS === 'android'
          ? { channelId: CHANNEL_ID }
          : {}),
      },
    });
  }

  return reminders.length;
}

export default function NotificationsScreen() {
  const [assignments, setAssignments] =
    useState<Assignment[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [permission, setPermission] = useState('default');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [scheduledCount, setScheduledCount] = useState(0);

  const checkPermission = useCallback(async () => {
    try {
      if (Platform.OS === 'web') {
        if (typeof Notification !== 'undefined') {
          setPermission(Notification.permission);
        } else {
          setPermission('unsupported');
        }

        return;
      }

      const Notifications =
        await prepareNativeNotifications();

      const result =
        await Notifications.getPermissionsAsync();

      setPermission(
        result.granted
          ? 'granted'
          : result.canAskAgain
            ? 'default'
            : 'denied'
      );
    } catch {
      setPermission('unsupported');
    }
  }, []);

  const loadAssignments = useCallback(async () => {
    setError('');

    try {
      const data = await getAssignments();

      if (!Array.isArray(data)) {
        throw new Error('Unexpected server response.');
      }

      setAssignments(data);

      if (Platform.OS !== 'web') {
        try {
          const count = await syncReminders(data);
          setScheduledCount(count);
        } catch {
          setNotice(
            'Assignments loaded, but reminders could not be scheduled.'
          );
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not load Canvas assignments.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    checkPermission();
    loadAssignments();
  }, [checkPermission, loadAssignments]);

  const getAlerts = (): AlertItem[] => {
    const now = Date.now();

    return assignments
      .filter((item) => item.dueAt && !item.submitted)
      .map((item): AlertItem | null => {
        const due = new Date(item.dueAt!).getTime();

        if (!Number.isFinite(due)) return null;

        const hours = (due - now) / HOUR;

        let type: AlertType;

        if (hours < 0) {
          type = 'overdue';
        } else if (hours <= 48) {
          type = 'due-soon';
        } else if (hours <= 168) {
          type = 'upcoming';
        } else {
          return null;
        }

        return {
          id: `${item.course}-${item.id}`,
          title: item.title,
          message:
            `${item.course || 'Your course'} · ` +
            new Date(due).toLocaleString([], {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            }),
          type,
          due,
        };
      })
      .filter((item): item is AlertItem => item !== null)
      .sort((a, b) => a.due - b.due);
  };

  const alerts = getAlerts();

  const count = {
    overdue: alerts.filter(
      (item) => item.type === 'overdue'
    ).length,

    'due-soon': alerts.filter(
      (item) => item.type === 'due-soon'
    ).length,

    upcoming: alerts.filter(
      (item) => item.type === 'upcoming'
    ).length,
  };

  const enableNotifications = async () => {
    setBusy(true);
    setNotice('');

    try {
      if (Platform.OS === 'web') {
        if (typeof Notification === 'undefined') {
          setNotice(
            'This browser does not support notifications.'
          );
          return;
        }

        const result =
          await Notification.requestPermission();

        setPermission(result);

        setNotice(
          result === 'granted'
            ? 'Browser notifications enabled.'
            : 'Allow notifications in your browser settings.'
        );

        return;
      }

      const Notifications =
        await prepareNativeNotifications();

      const result =
        await Notifications.requestPermissionsAsync();

      setPermission(
        result.granted
          ? 'granted'
          : result.canAskAgain
            ? 'default'
            : 'denied'
      );

      if (!result.granted) {
        setNotice(
          'Allow StudentHub notifications in your device settings.'
        );
        return;
      }

      const total = await syncReminders(assignments);

      setScheduledCount(total);

      setNotice(
        `Notifications enabled. ${total} reminders scheduled.`
      );
    } catch {
      setNotice('Could not enable notifications.');
    } finally {
      setBusy(false);
    }
  };

  const sendTestNotification = async () => {
    setNotice('');

    if (permission !== 'granted') {
      setNotice('Enable notifications first.');
      return;
    }

    try {
      if (Platform.OS === 'web') {
        if (typeof Notification === 'undefined') {
          setNotice('Notifications are not supported.');
          return;
        }

        new Notification(
          'StudentHub · Notifications are working!',
          {
            body: 'Your notification system is ready.',
            tag: 'studenthub-test',
          }
        );

        setNotice('Test notification sent.');
        return;
      }

      const Notifications =
        await prepareNativeNotifications();

      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'StudentHub',
          body: 'Your notifications are working!',
          sound: true,
        },
        trigger: {
          type:
            Notifications.SchedulableTriggerInputTypes
              .TIME_INTERVAL,
          seconds: 2,
          ...(Platform.OS === 'android'
            ? { channelId: CHANNEL_ID }
            : {}),
        },
      });

      setNotice(
        'Test notification scheduled for 2 seconds from now.'
      );
    } catch {
      setNotice('Could not send the test notification.');
    }
  };

  const refreshReminders = async () => {
    setBusy(true);
    setNotice('');

    try {
      const data = await getAssignments();

      if (!Array.isArray(data)) {
        throw new Error('Unexpected server response.');
      }

      setAssignments(data);

      const total = await syncReminders(data);

      setScheduledCount(total);
      setNotice(`${total} deadline reminders scheduled.`);
    } catch {
      setNotice('Could not refresh deadline reminders.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView
      style={styles.container}
      edges={['left', 'right', 'bottom']}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              checkPermission();
              loadAssignments();
            }}
          />
        }
      >
        <Text style={styles.eyebrow}>
          STUDENT WORKSPACE
        </Text>

        <Text style={styles.title}>
          Notifications
        </Text>

        <Text style={styles.subtitle}>
          Stay informed about upcoming assignments
          and important deadlines.
        </Text>

        <View style={styles.heroCard}>
          <Text style={styles.heroLabel}>
            YOUR DEADLINE SUMMARY
          </Text>

          <Text style={styles.heroNumber}>
            {loading || error ? '—' : alerts.length}
          </Text>

          <Text style={styles.heroDescription}>
            Overdue assignments and deadlines
            within the next 7 days
          </Text>

          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.redNumber}>
                {count.overdue}
              </Text>

              <Text style={styles.summaryLabel}>
                Overdue
              </Text>
            </View>

            <View style={styles.summaryItem}>
              <Text style={styles.orangeNumber}>
                {count['due-soon']}
              </Text>

              <Text style={styles.summaryLabel}>
                Within 48h
              </Text>
            </View>

            <View style={styles.summaryItem}>
              <Text style={styles.blueNumber}>
                {count.upcoming}
              </Text>

              <Text style={styles.summaryLabel}>
                Later this week
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.permissionCard}>
          <View style={styles.permissionHeading}>
            <Text style={styles.permissionTitle}>
              Deadline reminders
            </Text>

            <View
              style={[
                styles.statusBadge,
                permission === 'granted'
                  ? styles.enabledBadge
                  : styles.disabledBadge,
              ]}
            >
              <Text
                style={[
                  styles.badgeText,
                  {
                    color:
                      permission === 'granted'
                        ? '#15803D'
                        : '#64748B',
                  },
                ]}
              >
                {permission === 'granted'
                  ? 'Enabled'
                  : 'Disabled'}
              </Text>
            </View>
          </View>

          <Text style={styles.cardDescription}>
            {Platform.OS === 'web'
              ? 'Enable browser notifications to receive test alerts while using StudentHub.'
              : 'Receive reminders on your phone before your assignment deadlines.'}
          </Text>

          {Platform.OS !== 'web' && (
            <View style={styles.reminderBox}>
              <Text style={styles.reminderTitle}>
                Reminder schedule
              </Text>

              <View style={styles.reminderRow}>
                <View style={styles.reminderDot} />
                <Text style={styles.reminderText}>
                  24 hours before the deadline
                </Text>
              </View>

              <View style={styles.reminderRow}>
                <View style={styles.reminderDot} />
                <Text style={styles.reminderText}>
                  1 hour before the deadline
                </Text>
              </View>

              <Text style={styles.scheduledText}>
                {scheduledCount} reminders scheduled
              </Text>
            </View>
          )}

          {permission === 'denied' && (
            <Text style={styles.notice}>
              Notifications are blocked. Check your
              device or browser settings.
            </Text>
          )}

          <Pressable
            style={[
              styles.primaryButton,
              busy && styles.disabledButton,
            ]}
            onPress={enableNotifications}
            disabled={busy}
          >
            {busy ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>
                {permission === 'granted'
                  ? 'Notifications enabled'
                  : 'Enable notifications'}
              </Text>
            )}
          </Pressable>

          <Pressable
            style={styles.secondaryButton}
            onPress={sendTestNotification}
            disabled={busy}
          >
            <Text style={styles.secondaryButtonText}>
              Send test notification
            </Text>
          </Pressable>

          {Platform.OS !== 'web' &&
            permission === 'granted' && (
              <Pressable
                style={styles.secondaryButton}
                onPress={refreshReminders}
                disabled={busy || loading}
              >
                <Text style={styles.secondaryButtonText}>
                  Sync deadline reminders
                </Text>
              </Pressable>
            )}

          {!!notice && (
            <Text style={styles.notice}>
              {notice}
            </Text>
          )}
        </View>

        <View style={styles.listHeading}>
          <Text style={styles.sectionTitle}>
            Your alerts
          </Text>

          <Pressable
            onPress={() => {
              setLoading(true);
              loadAssignments();
            }}
            disabled={loading || busy}
          >
            <Text style={styles.refreshText}>
              Refresh
            </Text>
          </Pressable>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#3157D5"
            style={styles.loader}
          />
        ) : error ? (
          <View style={styles.emptyCard}>
            <Text style={styles.errorText}>
              {error}
            </Text>

            <Pressable onPress={loadAssignments}>
              <Text style={styles.refreshText}>
                Try again
              </Text>
            </Pressable>
          </View>
        ) : alerts.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Text style={styles.checkmark}>✓</Text>
            </View>

            <Text style={styles.emptyTitle}>
              You're all caught up!
            </Text>

            <Text style={styles.emptyDescription}>
              No overdue assignments or deadlines
              within the next seven days were found.
            </Text>
          </View>
        ) : (
          alerts.map((alert) => (
            <View
              key={alert.id}
              style={styles.alertCard}
            >
              <View
                style={[
                  styles.alertStripe,
                  {
                    backgroundColor:
                      alertColors[alert.type],
                  },
                ]}
              />

              <View style={styles.alertContent}>
                <Text
                  style={[
                    styles.alertCategory,
                    {
                      color: alertColors[alert.type],
                    },
                  ]}
                >
                  {alertLabels[alert.type]}
                </Text>

                <Text style={styles.alertTitle}>
                  {alert.title}
                </Text>

                <Text style={styles.alertMessage}>
                  {alert.message}
                </Text>
              </View>
            </View>
          ))
        )}

        <Text style={styles.footer}>
          StudentHub · Your school life, organized.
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
    padding: 22,
    paddingBottom: 40,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },

  eyebrow: {
    color: '#3157D5',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.6,
    marginBottom: 8,
  },

  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#172033',
  },

  subtitle: {
    color: '#64748B',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 24,
  },

  heroCard: {
    backgroundColor: '#172B70',
    borderRadius: 22,
    padding: 22,
    marginBottom: 18,
  },

  heroLabel: {
    color: '#C7D5FF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },

  heroNumber: {
    color: '#FFFFFF',
    fontSize: 48,
    fontWeight: '800',
    marginTop: 8,
  },

  heroDescription: {
    color: '#DCE5FF',
    fontSize: 13,
    lineHeight: 20,
  },

  summaryRow: {
    flexDirection: 'row',
    marginTop: 22,
    gap: 8,
  },

  summaryItem: {
    flex: 1,
    backgroundColor: '#FFFFFF14',
    padding: 12,
    borderRadius: 12,
  },

  redNumber: {
    color: '#FCA5A5',
    fontWeight: '800',
    fontSize: 25,
  },

  orangeNumber: {
    color: '#FCD34D',
    fontWeight: '800',
    fontSize: 25,
  },

  blueNumber: {
    color: '#BFDBFE',
    fontWeight: '800',
    fontSize: 25,
  },

  summaryLabel: {
    color: '#DCE5FF',
    fontSize: 11,
    marginTop: 6,
  },

  permissionCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 26,
  },

  permissionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },

  permissionTitle: {
    color: '#172033',
    fontSize: 17,
    fontWeight: '800',
    flexShrink: 1,
  },

  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  enabledBadge: {
    backgroundColor: '#DCFCE7',
  },

  disabledBadge: {
    backgroundColor: '#F1F5F9',
  },

  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },

  cardDescription: {
    color: '#64748B',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 10,
    marginBottom: 16,
  },

  reminderBox: {
    backgroundColor: '#F5F7FC',
    padding: 16,
    borderRadius: 12,
    marginBottom: 18,
  },

  reminderTitle: {
    color: '#172033',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 12,
  },

  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },

  reminderDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#3157D5',
  },

  reminderText: {
    color: '#475569',
    fontSize: 13,
  },

  scheduledText: {
    color: '#3157D5',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 5,
  },

  primaryButton: {
    backgroundColor: '#3157D5',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },

  disabledButton: {
    opacity: 0.6,
  },

  secondaryButton: {
    borderWidth: 1,
    borderColor: '#D5DFF5',
    padding: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },

  secondaryButtonText: {
    color: '#3157D5',
    fontWeight: '700',
    fontSize: 13,
  },

  notice: {
    color: '#475569',
    fontSize: 12,
    marginTop: 12,
    marginBottom: 6,
    lineHeight: 19,
  },

  listHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#172033',
  },

  refreshText: {
    color: '#3157D5',
    fontWeight: '700',
    fontSize: 13,
  },

  loader: {
    marginTop: 24,
  },

  alertCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
    overflow: 'hidden',
  },

  alertStripe: {
    width: 4,
  },

  alertContent: {
    padding: 16,
    flex: 1,
  },

  alertCategory: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 7,
  },

  alertTitle: {
    color: '#172033',
    fontWeight: '700',
    fontSize: 15,
  },

  alertMessage: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 7,
    lineHeight: 19,
  },

  emptyCard: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },

  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },

  checkmark: {
    color: '#15803D',
    fontSize: 25,
    fontWeight: '800',
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#172033',
  },

  emptyDescription: {
    color: '#64748B',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
  },

  errorText: {
    color: '#B91C1C',
    marginBottom: 12,
    textAlign: 'center',
  },

  footer: {
    color: '#94A3B8',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 30,
  },
});