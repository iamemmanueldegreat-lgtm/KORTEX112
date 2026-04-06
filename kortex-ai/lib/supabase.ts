import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://kpgcdfkorpixptkkmrol.supabase.co';
const supabaseAnonKey =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtwZ2NkZmtvcnBpeHB0a2ttcm9sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ4ODQ1NTcsImV4cCI6MjA5MDQ2MDU1N30.bMSr7kzcxe2rcYS5_NNe4L7FLh6rt3brSf3zsRrVBJk';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
