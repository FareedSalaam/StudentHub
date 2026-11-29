
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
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
  status?: 'overdue' | 'due-soon' | 'upcoming';
};

type AlertItem = {
  id: string;
  title: string;
  message: string;
  type: 'overdue' | 'due-soon' | 'upcoming';
};

export default function NotificationsScreen() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [permission, setPermission] = useState('default');
  const [notice, setNotice] = useState('');

  const loadAssignments = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        'http://192.168.1.108:3001/api/assignments'
      );

      if (!response.ok) {
        throw new Error('Unable to load Canvas assignments.');
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error('Unexpected server response.');
      }

      setAssignments(data);
    } catch (e) {
      console.error('Notification data error:', e);
      setError('Could not connect to Canvas. Check that your backend is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAssignments();

    if (typeof Notification !== 'undefined') {
      setPermission(Notification.permission);
    }
  }, [loadAssignments]);

  const getAlerts = (): AlertItem[] => {
    const now = Date.now();

    return assignments
      .filter((item) => item.dueAt)
      .map((item) => {
        const due = new Date(item.dueAt!).getTime();
        const hours = (due - now) / (1000 * 60 * 60);

        let type: AlertItem['type'];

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
          id: String(item.id),
          title: item.title,
          message:
            `${item.course || 'Your course'} · ${new Date(
              item.dueAt!
            ).toLocaleString([], {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            })}`,
          type,
        };
      })
      .filter((item): item is AlertItem => item !== null)
      .sort((a, b) => {
        const order = { overdue: 0, 'due-soon': 1, upcoming: 2 };
        return order[a.type] - order[b.type];
      });
  };

  const alerts = getAlerts();

  const enableNotifications = async () => {
    setNotice('');

    if (typeof Notification === 'undefined') {
      setNotice('This browser does not support system notifications.');
      return;
    }

    try {
      let result = Notification.permission;

      if (result === 'default') {
        result = await Notification.requestPermission();
      }

      setPermission(result);

      if (result === 'granted') {
        setNotice('Notifications enabled! Send yourself a test below.');
      } else {
        setNotice(
          'Notifications were not enabled. You can change this in your browser settings.'
        );
      }
    } catch {
      setNotice('Could not request permission in this browser.');
    }
  };

  const sendTestNotification = () => {
    if (typeof Notification === 'undefined') {
      setNotice('System notifications are not supported here.');
      return;
    }

    if (Notification.permission !== 'granted') {
      setNotice('Enable notifications first.');
      return;
    }

    const firstAlert = alerts[0];

    const title = firstAlert
      ? firstAlert.type === 'overdue'
        ? 'StudentHub · Overdue assignment'
        : firstAlert.type === 'due-soon'
          ? 'StudentHub · Deadline approaching'
          : 'StudentHub · Upcoming assignment'
      : 'StudentHub · Notifications are working!';

    const body = firstAlert
      ? `${firstAlert.title} — ${firstAlert.message}`
      : 'Your notification system is set up. You are ready to stay on top of deadlines.';

    try {
      new Notification(title, {
        body,
        tag: firstAlert ? firstAlert.id : 'studenthub-test',
      });
      setNotice('Test notification sent! Check your computer notifications.');
    } catch {
      setNotice('Your browser could not display the notification.');
    }
  };

  const count = {
    overdue: alerts.filter((a) => a.type === 'overdue').length,
    'due-soon': alerts.filter((a) => a.type === 'due-soon').length,
    upcoming: alerts.filter((a) => a.type === 'upcoming').length,
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>‹ Back to StudentHub</Text>
        </Pressable>

        <Text style={styles.eyebrow}>STUDENT SUCCESS</Text>
        <Text style={styles.title}>Notifications</Text>
        <Text style={styles.subtitle}>
          Know what needs your attention before a deadline sneaks up on you.
        </Text>

        <View style={styles.heroCard}>
          <Text style={styles.heroLabel}>YOUR DEADLINE SUMMARY</Text>
          <Text style={styles.heroNumber}>{alerts.length}</Text>
          <Text style={styles.heroDescription}>
            assignments needing attention in the next 7 days
          </Text>

          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.redNumber}>{count.overdue}</Text>
              <Text style={styles.summaryLabel}>Overdue</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.orangeNumber}>{count['due-soon']}</Text>
              <Text style={styles.summaryLabel}>Due within 48h</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.blueNumber}>{count.upcoming}</Text>
              <Text style={styles.summaryLabel}>This week</Text>
            </View>
          </View>
        </View>

        <View style={styles.permissionCard}>
          <View style={styles.permissionHeading}>
            <Text style={styles.permissionTitle}>Desktop notifications</Text>
            <Text style={styles.permissionIcon}>🔔</Text>
          </View>

          <Text style={styles.cardDescription}>
            Allow StudentHub to display deadline alerts through your browser.
          </Text>

          <Text style={styles.permissionStatus}>
            Status: {
              permission === 'granted'
                ? 'Enabled'
                : permission === 'denied'
                  ? 'Blocked in browser settings'
                  : 'Not enabled'
            }
          </Text>

          <Pressable
            style={styles.primaryButton}
            onPress={enableNotifications}
          >
            <Text style={styles.primaryButtonText}>
              {permission === 'granted'
                ? 'Notifications enabled'
                : 'Enable notifications'}
            </Text>
          </Pressable>

          <Pressable
            style={styles.secondaryButton}
            onPress={sendTestNotification}
          >
            <Text style={styles.secondaryButtonText}>
              Send test notification
            </Text>
          </Pressable>

          {!!notice && <Text style={styles.notice}>{notice}</Text>}
        </View>

        <View style={styles.listHeading}>
          <Text style={styles.sectionTitle}>Your alerts</Text>
          <Pressable onPress={loadAssignments}>
            <Text style={styles.refreshText}>Refresh</Text>
          </Pressable>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#5856D6"
            style={styles.loader}
          />
        ) : error ? (
          <View style={styles.emptyCard}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={loadAssignments}>
              <Text style={styles.refreshText}>Try again</Text>
            </Pressable>
          </View>
        ) : alerts.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>✨</Text>
            <Text style={styles.emptyTitle}>You're all caught up</Text>
            <Text style={styles.cardDescription}>
              No unsubmitted assignments are due in the next seven days
              or overdue, based on the data returned by Canvas.
            </Text>
          </View>
        ) : (
          alerts.map((alert) => (
            <View key={alert.id} style={styles.alertCard}>
              <View
                style={[
                  styles.alertStripe,
                  alert.type === 'overdue' && styles.redStripe,
                  alert.type === 'due-soon' && styles.orangeStripe,
                ]}
              />
              <View style={styles.alertContent}>
                <Text
                  style={[
                    styles.alertCategory,
                    alert.type === 'overdue' && styles.redText,
                    alert.type === 'due-soon' && styles.orangeText,
                  ]}
                >
                  {alert.type === 'overdue'
                    ? 'OVERDUE'
                    : alert.type === 'due-soon'
                      ? 'DUE SOON'
                      : 'UPCOMING'}
                </Text>
                <Text style={styles.alertTitle}>{alert.title}</Text>
                <Text style={styles.alertMessage}>{alert.message}</Text>
              </View>
            </View>
          ))
        )}

        <Text style={styles.footer}>
          StudentHub · Built to help students stay on track
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F7FB',
  },
  content: {
    padding: 22,
    paddingBottom: 40,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 24,
  },
  backText: {
    color: '#5856D6',
    fontWeight: '700',
    fontSize: 14,
  },
  eyebrow: {
    color: '#5856D6',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 8,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: '#20243A',
  },
  subtitle: {
    color: '#73788B',
    fontSize: 15,
    lineHeight: 23,
    marginTop: 8,
    marginBottom: 22,
  },
  heroCard: {
    backgroundColor: '#242344',
    borderRadius: 22,
    padding: 24,
    marginBottom: 16,
  },
  heroLabel: {
    color: '#D2D0FF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.3,
  },
  heroNumber: {
    color: '#FFFFFF',
    fontSize: 48,
    fontWeight: '800',
    marginTop: 8,
  },
  heroDescription: {
    color: '#E1E0F1',
    fontSize: 13,
    marginTop: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    marginTop: 24,
    gap: 8,
  },
  summaryItem: {
    flex: 1,
    backgroundColor: '#FFFFFF14',
    padding: 12,
    borderRadius: 12,
  },
  redNumber: {
    color: '#FF9696',
    fontWeight: '800',
    fontSize: 23,
  },
  orangeNumber: {
    color: '#FFD08A',
    fontWeight: '800',
    fontSize: 23,
  },
  blueNumber: {
    color: '#C8C5FF',
    fontWeight: '800',
    fontSize: 23,
  },
  summaryLabel: {
    color: '#E1E0F1',
    fontSize: 11,
    marginTop: 5,
  },
  permissionCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 18,
    marginBottom: 26,
  },
  permissionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  permissionTitle: {
    color: '#20243A',
    fontSize: 17,
    fontWeight: '800',
  },
  permissionIcon: {
    fontSize: 22,
  },
  cardDescription: {
    color: '#73788B',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },
  permissionStatus: {
    color: '#4B5065',
    fontSize: 12,
    marginTop: 14,
    marginBottom: 14,
    fontWeight: '600',
  },
  primaryButton: {
    backgroundColor: '#5856D6',
    padding: 14,
    borderRadius: 11,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#DCDCF2',
    padding: 13,
    borderRadius: 11,
    alignItems: 'center',
    marginTop: 10,
  },
  secondaryButtonText: {
    color: '#5856D6',
    fontWeight: '700',
  },
  notice: {
    color: '#4B5065',
    fontSize: 12,
    marginTop: 12,
    lineHeight: 18,
  },
  listHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#20243A',
  },
  refreshText: {
    color: '#5856D6',
    fontWeight: '700',
  },
  loader: {
    marginTop: 24,
  },
  alertCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    marginBottom: 10,
    overflow: 'hidden',
  },
  alertStripe: {
    width: 5,
    backgroundColor: '#5856D6',
  },
  redStripe: {
    backgroundColor: '#DC4545',
  },
  orangeStripe: {
    backgroundColor: '#E49A24',
  },
  alertContent: {
    padding: 16,
    flex: 1,
  },
  alertCategory: {
    color: '#5856D6',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 6,
  },
  redText: {
    color: '#DC4545',
  },
  orangeText: {
    color: '#B87510',
  },
  alertTitle: {
    color: '#20243A',
    fontWeight: '800',
    fontSize: 15,
  },
  alertMessage: {
    color: '#73788B',
    fontSize: 12,
    marginTop: 6,
    lineHeight: 18,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 30,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#20243A',
  },
  errorText: {
    color: '#B42318',
    marginBottom: 12,
    textAlign: 'center',
  },
  footer: {
    color: '#989BAD',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 30,
  },
});
