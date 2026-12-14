/** Turn timing uses a monotonic clock, so changing the phone's time cannot move the deadline. */
export const now = () => performance.now();
