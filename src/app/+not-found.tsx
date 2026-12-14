import { Redirect } from 'expo-router';

/** An old or mistyped link simply lands on the home screen. */
export default function NotFound() {
  return <Redirect href="/" />;
}
