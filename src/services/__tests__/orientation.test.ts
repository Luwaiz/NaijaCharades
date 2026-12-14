import * as ScreenOrientation from 'expo-screen-orientation';
import { holdLandscape } from '../orientation';

jest.mock('expo-screen-orientation', () => ({
  OrientationLock: { LANDSCAPE: 'landscape' },
  lockAsync: jest.fn(() => Promise.resolve()),
  unlockAsync: jest.fn(() => Promise.resolve()),
}));

test('stays sideways while one screen hands over to the next, then lets go', () => {
  jest.useFakeTimers();
  const countdown = holdLandscape();
  countdown();
  const turn = holdLandscape();
  jest.runAllTimers();
  expect(ScreenOrientation.unlockAsync).not.toHaveBeenCalled();
  turn();
  jest.runAllTimers();
  expect(ScreenOrientation.unlockAsync).toHaveBeenCalledTimes(1);
});
