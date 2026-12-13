/**
 * Alerts on this device, without a server. They can only appear while Dry Sky is
 * running (in front, or in a background tab or window). When it is closed there
 * are none. Every call is guarded because many browsers lack parts of this.
 */
export type AlertPermission = 'unsupported' | 'default' | 'granted' | 'denied';

export function alertPermission(): AlertPermission {
  try {
    if (typeof Notification === 'undefined') return 'unsupported';
    return Notification.permission;
  } catch {
    return 'unsupported';
  }
}

/** Ask the person. Must be called from a tap. */
export async function askForAlerts(): Promise<AlertPermission> {
  try {
    if (typeof Notification === 'undefined') return 'unsupported';
    return await Notification.requestPermission();
  } catch {
    return 'unsupported';
  }
}

/** Show one alert. Phones need it to go through the service worker; desktops accept either way. */
export async function showAlert(title: string, body: string, tag: string): Promise<void> {
  if (alertPermission() !== 'granted') return;
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    if (registration) await registration.showNotification(title, { body, tag, icon: './icon-180.png' });
    else new Notification(title, { body, tag });
  } catch {
    // Nothing to do: the same message is shown inside the app.
  }
}
