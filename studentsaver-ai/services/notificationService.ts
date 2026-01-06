
export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!('Notification' in window)) {
    console.warn('This browser does not support desktop notification');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
};

export const sendBudgetNotification = (title: string, body: string) => {
  if (Notification.permission === 'granted') {
    const notification = new Notification(title, {
      body,
      icon: 'https://cdn-icons-png.flaticon.com/512/2454/2454261.png', // A generic coin icon
    });

    notification.onclick = () => {
      window.focus();
      notification.close();
    };
  }
};

export const scheduleReminder = (minutes: number, title: string, body: string) => {
  setTimeout(() => {
    sendBudgetNotification(title, body);
  }, minutes * 60000);
};
