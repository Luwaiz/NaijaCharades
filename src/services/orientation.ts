import * as ScreenOrientation from 'expo-screen-orientation';

// Locking is unsupported on some devices (and the web): the layouts cope either way.
const ignore = () => {};

let holders = 0;

/**
 * Holds the screen sideways until the returned function is called. Everywhere else the app
 * follows how the device is held.
 */
export function holdLandscape(): () => void {
  if (holders++ === 0) ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(ignore);
  return () => {
    // Waits a tick: the countdown hands straight over to the turn, which must not turn the screen.
    setTimeout(() => {
      if (--holders === 0) ScreenOrientation.unlockAsync().catch(ignore);
    });
  };
}
