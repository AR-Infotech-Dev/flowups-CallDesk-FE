let pendingRequests = 0;
const listeners = new Set();
const activeFlyouts = new Set();
const flyoutListeners = new Set();

export function registerOpenFlyout() {
  const token = Symbol("flyout");
  activeFlyouts.add(token);
  flyoutListeners.forEach((listener) => listener(true));
  return () => {
    activeFlyouts.delete(token);
    flyoutListeners.forEach((listener) => listener(activeFlyouts.size > 0));
  };
}

export function subscribeOpenFlyouts(listener) {
  flyoutListeners.add(listener);
  listener(activeFlyouts.size > 0);
  return () => flyoutListeners.delete(listener);
}

function notify() {
  const isLoading = pendingRequests > 0;
  listeners.forEach((listener) => listener(isLoading));
}

export function showGlobalLoader() {
  pendingRequests += 1;
  notify();
}

export function hideGlobalLoader() {
  pendingRequests = Math.max(0, pendingRequests - 1);
  notify();
}

export function subscribeLoader(listener) {
  listeners.add(listener);
  listener(pendingRequests > 0);

  return () => {
    listeners.delete(listener);
  };
}
