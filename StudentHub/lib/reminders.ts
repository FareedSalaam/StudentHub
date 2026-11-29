
import { Platform } from 'react-native';
import type { Assignment } from './api';
import { getToken, subscribeAuth } from './auth';

const HOUR = 60 * 60 * 1000;
const CHANNEL_ID = 'studenthub-deadlines';
const SOURCE = 'studenthub-deadline';

let queue: Promise<unknown> = Promise.resolve();
let generation = 0;
let loggingOut = false;

subscribeAuth((token) => {
  generation++;

  if (token) {
    loggingOut = false;
  }
});

function enqueue<T>(operation: () => Promise<T>): Promise<T> {
  const result = queue.then(operation, operation);

  queue = result.then(
    () => undefined,
    () => undefined
  );

  return result;
}

export function getReminderGeneration() {
  return generation;
}

export async function prepareNativeNotifications() {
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

async function cancelExistingReminders() {
  if (Platform.OS === 'web') return;

  const Notifications = await import('expo-notifications');

  const existing =
    await Notifications.getAllScheduledNotificationsAsync();

  for (const notification of existing) {
    if (notification.content.data?.source === SOURCE) {
      await Notifications.cancelScheduledNotificationAsync(
        notification.identifier
      );
    }
  }
}

export async function cancelDeadlineReminders() {
  loggingOut = true;
  generation++;

  try {
    await enqueue(cancelExistingReminders);
  } catch (error) {
    loggingOut = false;
    throw error;
  }
}

export function syncReminders(
  assignments: Assignment[],
  session: number
): Promise<number> {
  if (Platform.OS === 'web') {
    return Promise.resolve(0);
  }

  return enqueue(async () => {
    const isCurrentSession = () =>
      !loggingOut && session === generation;

    if (!isCurrentSession() || !(await getToken())) {
      return 0;
    }

    const Notifications =
      await prepareNativeNotifications();

    const permission =
      await Notifications.getPermissionsAsync();

    if (!permission.granted || !isCurrentSession()) {
      return 0;
    }

    const now = Date.now();

    const reminders = assignments
      .filter(
        (item) =>
          item.dueAt &&
          !item.submitted &&
          !item.locked
      )
      .flatMap((item) => {
        const due = new Date(item.dueAt!).getTime();

        if (!Number.isFinite(due)) return [];

        return [24, 1].map((hours) => ({
          date: due - hours * HOUR,
          hours,
          assignmentId: String(item.id),
        }));
      })
      .filter((item) => item.date > now + 5000)
      .sort((a, b) => a.date - b.date)
      .slice(0, 60);

    await cancelExistingReminders();

    let count = 0;

    for (const reminder of reminders) {
      if (!isCurrentSession()) break;

      if (reminder.date <= Date.now() + 1000) {
        continue;
      }

      const identifier =
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'StudentHub · Deadline approaching',
            body:
              reminder.hours === 24
                ? 'An assignment is due in 24 hours.'
                : 'An assignment is due in 1 hour.',
            sound: true,
            data: {
              source: SOURCE,
              assignmentId: reminder.assignmentId,
            },
          },

          trigger: {
            type:
              Notifications.SchedulableTriggerInputTypes.DATE,
            date: new Date(reminder.date),
            ...(Platform.OS === 'android'
              ? { channelId: CHANNEL_ID }
              : {}),
          },
        });

      if (!isCurrentSession()) {
        await Notifications.cancelScheduledNotificationAsync(
          identifier
        );

        break;
      }

      count++;
    }

    return isCurrentSession() ? count : 0;
  });
}
