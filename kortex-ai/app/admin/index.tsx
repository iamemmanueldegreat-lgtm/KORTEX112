import { Redirect } from 'expo-router';

// Redirect /admin to the admin tabs overview
export default function AdminIndex() {
  return <Redirect href="/admin/(tabs)/overview" />;
}
