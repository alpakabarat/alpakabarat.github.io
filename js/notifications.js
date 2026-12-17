import { GAME_CONFIG } from './config.js';
import { saveState } from './storage.js';

export function isNotificationSupported() {
  return typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator;
}

export function getNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function syncPeriodicRegistration(enabled) {
  if (!('serviceWorker' in navigator)) {
    return { supported: false, registered: false };
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    if (!registration || !('periodicSync' in registration)) {
      return { supported: false, registered: false };
    }

    if (!enabled || getNotificationPermission() !== 'granted') {
      try {
        await registration.periodicSync.unregister(GAME_CONFIG.periodicSyncTag);
      } catch (_) {
        // Ignore if not previously registered
      }
      return { supported: true, registered: false };
    }

    if ('permissions' in navigator && navigator.permissions?.query) {
      try {
        const perm = await navigator.permissions.query({ name: 'periodic-background-sync' });
        if (perm.state === 'denied') {
          return { supported: true, registered: false, reason: 'denied' };
        }
      } catch (_) {
        // Some browsers don't recognize the query name even with periodicSync available
      }
    }

    await registration.periodicSync.register(GAME_CONFIG.periodicSyncTag, {
      minInterval: GAME_CONFIG.periodicSyncMinIntervalMs
    });
    return { supported: true, registered: true };
  } catch (_) {
    return { supported: true, registered: false };
  }
}

export async function requestNotificationPermissionAndSync(state) {
  if (!isNotificationSupported()) {
    return { permission: 'unsupported', enabled: false };
  }

  let permission = Notification.permission;
  if (permission === 'default') {
    try {
      permission = await Notification.requestPermission();
    } catch (_) {
      permission = Notification.permission;
    }
  }

  const enabled = permission === 'granted';
  state.notificationsEnabled = enabled;
  saveState(state);
  await syncPeriodicRegistration(enabled);
  return { permission, enabled };
}
