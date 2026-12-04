/**
 * Subscribes to quiet-status notification taps and routes to Home.
 * Mount once near the root navigator.
 */

import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';

import { shouldOpenHomeFromNotificationResponse } from '@/services/quiet-notifications';

/** Navigate to Home when a quiet-status notification is tapped. */
export function useQuietNotificationResponse(): void {
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as
        Record<string, unknown> | undefined;
      if (!shouldOpenHomeFromNotificationResponse(data)) {
        return;
      }
      router.replace('/');
    });

    return () => {
      subscription.remove();
    };
  }, []);
}
