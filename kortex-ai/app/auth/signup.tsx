import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  Modal,
  FlatList,
} from 'react-native';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '@/constants/colors';
import { useAuthStore, type UserRole, type UserLevel, USER_LEVELS, NIGERIAN_UNIVERSITIES } from '@/store/authStore';

const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT Abuja', 'Gombe',
  'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos',
  'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto',
  'Taraba', 'Yobe', 'Zamfara',
];

export default function SignupScreen() {
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<UserRole>('student');
  const [state, setState] = useState('');
  const [school, setSchool] = useState('');
  const [department, setDepartment] = useState('');
  const [level, setLevel] = useState<UserLevel | ''>('');
  const [showSchoolDropdown, setShowSchoolDropdown] = useState(false);
  const [schoolSearch, setSchoolSearch] = useState('');
  const [showStateDropdown, setShowStateDropdown] = useState(false);
  const [showLevelDropdown, setShowLevelDropdown] = useState(false);
  const { signup, loading } = useAuthStore();

  const filteredSchools = useMemo(() => {
    if (schoolSearch.trim() === '') return NIGERIAN_UNIVERSITIES as readonly string[];
    return (NIGERIAN_UNIVERSITIES as readonly string[]).filter((s) =>
      s.toLowerCase().includes(schoolSearch.toLowerCase())
    );
  }, [schoolSearch]);

  const handleSignup = async () => {
    if (!fullName.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Please fill in all fields.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak password', 'Password must be at least 6 characters.');
      return;
    }
    if (!state || !school || !department || !level) {
      Alert.alert('Missing fields', 'Please fill in your school details.');
      return;
    }
    const { error } = await signup(email.trim(), password, fullName.trim(), role, state, school, department, level as UserLevel);
    if (error) {
      Alert.alert('Signup Failed', error);
    } else {
      router.replace('/onboarding');
    }
  };

  const canProceedStep1 = fullName.trim() && email.trim() && password.trim() && password.length >= 6;
  const canProceedStep2 = state && school && department && level;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.blobTopRight} />
      <View style={styles.blobBottomLeft} />

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => (step > 1 ? setStep(step - 1) : router.back())}
          style={styles.backButton}
          accessibilityLabel="Go back"
          accessibilityRole="button"
          hitSlop={8}
        >
          <MaterialIcons name="arrow-back" size={24} color={COLORS.primary} />
        </Pressable>
        <Text style={styles.logo}>KORTEX</Text>
        <View style={styles.stepIndicator}>
          <View style={[styles.stepDot, step >= 1 && styles.stepDotActive]} />
          <View style={[styles.stepDot, step >= 2 && styles.stepDotActive]} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {step === 1 ? (
          <>
            {/* Step 1: Account Info */}
            <View style={styles.heroSection}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>STEP 1 OF 2</Text>
              </View>
              <Text style={styles.heroTitle}>
                CREATE YOUR{'\n'}
                <Text style={styles.heroAccent}>ACCOUNT</Text>
              </Text>
              <Text style={styles.heroSubtitle}>
                Set up your credentials to access your personalised learning space.
              </Text>
            </View>

            <View style={styles.card}>
              {/* Full Name */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>FULL NAME</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your name"
                  placeholderTextColor="rgba(255,255,255,0.25)"
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                  accessibilityLabel="Full name"
                />
              </View>

              {/* Email */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>UNIVERSITY EMAIL</Text>
                <TextInput
                  style={styles.input}
                  placeholder="name@university.edu.ng"
                  placeholderTextColor="rgba(255,255,255,0.25)"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  accessibilityLabel="University email"
                />
              </View>

              {/* Password */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>PASSWORD</Text>
                <View style={styles.passwordWrapper}>
                  <TextInput
                    style={[styles.input, { flex: 1, marginBottom: 0 }]}
                    placeholder="Min. 6 characters"
                    placeholderTextColor="rgba(255,255,255,0.25)"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    accessibilityLabel="Password"
                  />
                  <Pressable
                    onPress={() => setShowPassword((v) => !v)}
                    style={styles.eyeButton}
                    hitSlop={8}
                    accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <MaterialIcons
                      name={showPassword ? 'visibility-off' : 'visibility'}
                      size={18}
                      color={COLORS.onSurfaceVariant}
                    />
                  </Pressable>
                </View>
              </View>

              {/* Role toggle */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>I AM A</Text>
                <View style={styles.roleToggle}>
                  {(['student', 'class_rep'] as UserRole[]).map((r) => (
                    <Pressable
                      key={r}
                      onPress={() => setRole(r)}
                      style={[styles.roleOption, role === r && styles.roleOptionActive]}
                      accessibilityLabel={r === 'student' ? 'Student' : 'Class Representative'}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: role === r }}
                    >
                      <MaterialIcons
                        name={r === 'student' ? 'school' : 'admin-panel-settings'}
                        size={16}
                        color={role === r ? '#000000' : COLORS.onSurfaceVariant}
                      />
                      <Text style={[styles.roleText, role === r && styles.roleTextActive]}>
                        {r === 'student' ? 'Student' : 'Class Rep'}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Next */}
              <Pressable
                onPress={() => {
                  if (!canProceedStep1) {
                    Alert.alert('Missing fields', 'Please fill in all fields and ensure password is at least 6 characters.');
                    return;
                  }
                  setStep(2);
                }}
                style={({ pressed }) => [styles.submitButton, pressed && { opacity: 0.87, transform: [{ scale: 0.98 }] }]}
                accessibilityLabel="Continue to school details"
                accessibilityRole="button"
              >
                <LinearGradient
                  colors={['#f4ffc6', '#D4FF00']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.submitGradient}
                >
                  <Text style={styles.submitText}>CONTINUE</Text>
                  <MaterialIcons name="arrow-forward" size={20} color="#000000" />
                </LinearGradient>
              </Pressable>

              {/* Login link */}
              <View style={styles.loginRow}>
                <Text style={styles.loginText}>Already have an account? </Text>
                <Pressable onPress={() => router.replace('/auth/login')} hitSlop={8}>
                  <Text style={styles.loginLink}>Log In</Text>
                </Pressable>
              </View>
            </View>
          </>
        ) : (
          <>
            {/* Step 2: School Details */}
            <View style={styles.heroSection}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>STEP 2 OF 2</Text>
              </View>
              <Text style={styles.heroTitle}>
                YOUR SCHOOL{'\n'}
                <Text style={styles.heroAccent}>DETAILS</Text>
              </Text>
              <Text style={styles.heroSubtitle}>
                This helps us personalise your learning experience with the right materials.
              </Text>
            </View>

            <View style={styles.card}>
              {/* State */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>STATE</Text>
                <Pressable
                  onPress={() => setShowStateDropdown(true)}
                  style={styles.input}
                  accessibilityLabel="Select state"
                >
                  <Text style={state ? styles.inputText : styles.placeholderText}>
                    {state || 'Select your state'}
                  </Text>
                  <MaterialIcons name="arrow-drop-down" size={24} color={COLORS.onSurfaceVariant} />
                </Pressable>
              </View>

              {/* School */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>SCHOOL</Text>
                <Pressable
                  onPress={() => setShowSchoolDropdown(true)}
                  style={styles.input}
                  accessibilityLabel="Select school"
                >
                  <Text style={school ? styles.inputText : styles.placeholderText} numberOfLines={1}>
                    {school || 'Search your school'}
                  </Text>
                  <MaterialIcons name="arrow-drop-down" size={24} color={COLORS.onSurfaceVariant} />
                </Pressable>
              </View>

              {/* Department */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>DEPARTMENT</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Computer Science"
                  placeholderTextColor="rgba(255,255,255,0.25)"
                  value={department}
                  onChangeText={setDepartment}
                  autoCapitalize="words"
                  accessibilityLabel="Department"
                />
              </View>

              {/* Level */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>LEVEL</Text>
                <Pressable
                  onPress={() => setShowLevelDropdown(true)}
                  style={styles.input}
                  accessibilityLabel="Select level"
                >
                  <Text style={level ? styles.inputText : styles.placeholderText}>
                    {level || 'Select your level'}
                  </Text>
                  <MaterialIcons name="arrow-drop-down" size={24} color={COLORS.onSurfaceVariant} />
                </Pressable>
              </View>

              {/* Submit */}
              <Pressable
                onPress={handleSignup}
                disabled={loading}
                style={({ pressed }) => [styles.submitButton, pressed && { opacity: 0.87, transform: [{ scale: 0.98 }] }]}
                accessibilityLabel="Create account"
                accessibilityRole="button"
              >
                <LinearGradient
                  colors={['#f4ffc6', '#D4FF00']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.submitGradient}
                >
                  {loading ? (
                    <ActivityIndicator color="#000000" />
                  ) : (
                    <>
                      <Text style={styles.submitText}>CREATE ACCOUNT</Text>
                      <MaterialIcons name="bolt" size={20} color="#000000" />
                    </>
                  )}
                </LinearGradient>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>

      {/* State Dropdown Modal */}
      <Modal visible={showStateDropdown} transparent animationType="fade" onRequestClose={() => setShowStateDropdown(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowStateDropdown(false)}>
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            <Text style={styles.modalTitle}>Select State</Text>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
              {NIGERIAN_STATES.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => { setState(s); setShowStateDropdown(false); }}
                  style={[styles.modalItem, state === s && styles.modalItemActive]}
                >
                  <Text style={[styles.modalItemText, state === s && styles.modalItemTextActive]}>{s}</Text>
                  {state === s && <MaterialIcons name="check" size={18} color={COLORS.primary} />}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      {/* School Dropdown Modal */}
      <Modal visible={showSchoolDropdown} transparent animationType="fade" onRequestClose={() => setShowSchoolDropdown(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowSchoolDropdown(false)}>
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            <Text style={styles.modalTitle}>Search School</Text>
            <View style={styles.searchBox}>
              <MaterialIcons name="search" size={20} color={COLORS.onSurfaceVariant} />
              <TextInput
                style={styles.searchInput}
                placeholder="Type to search..."
                placeholderTextColor="rgba(255,255,255,0.25)"
                value={schoolSearch}
                onChangeText={setSchoolSearch}
                autoCapitalize="none"
              />
            </View>
            <FlatList
              data={filteredSchools}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => { setSchool(item); setShowSchoolDropdown(false); setSchoolSearch(''); }}
                  style={[styles.modalItem, school === item && styles.modalItemActive]}
                >
                  <Text style={[styles.modalItemText, school === item && styles.modalItemTextActive]} numberOfLines={1}>
                    {item}
                  </Text>
                  {school === item && <MaterialIcons name="check" size={18} color={COLORS.primary} />}
                </Pressable>
              )}
              style={{ maxHeight: 300 }}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </Pressable>
      </Modal>

      {/* Level Dropdown Modal */}
      <Modal visible={showLevelDropdown} transparent animationType="fade" onRequestClose={() => setShowLevelDropdown(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowLevelDropdown(false)}>
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            <Text style={styles.modalTitle}>Select Level</Text>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
              {USER_LEVELS.map((l) => (
                <Pressable
                  key={l}
                  onPress={() => { setLevel(l); setShowLevelDropdown(false); }}
                  style={[styles.modalItem, level === l && styles.modalItemActive]}
                >
                  <Text style={[styles.modalItemText, level === l && styles.modalItemTextActive]}>{l}</Text>
                  {level === l && <MaterialIcons name="check" size={18} color={COLORS.primary} />}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  blobTopRight: {
    position: 'absolute',
    top: '-10%',
    right: '-5%',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: COLORS.secondary,
    opacity: 0.05,
  },
  blobBottomLeft: {
    position: 'absolute',
    bottom: '-10%',
    left: '-5%',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: COLORS.primary,
    opacity: 0.04,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 8,
  },
  backButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.5,
    color: COLORS.primary,
    textTransform: 'uppercase',
    flex: 1,
  },
  stepIndicator: { flexDirection: 'row', gap: 6 },
  stepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: `${COLORS.outlineVariant}40` },
  stepDotActive: { backgroundColor: COLORS.primary },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 48 },
  heroSection: { marginTop: 20, marginBottom: 32 },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: `${COLORS.outlineVariant}30`,
    backgroundColor: COLORS.surfaceContainerHighest,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 16,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    color: COLORS.primary,
    textTransform: 'uppercase',
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: -1.5,
    lineHeight: 40,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  heroAccent: { color: COLORS.primary },
  heroSubtitle: {
    fontSize: 14,
    color: COLORS.onSurfaceVariant,
    lineHeight: 22,
    maxWidth: '90%',
  },
  card: {
    backgroundColor: 'rgba(26,25,25,0.8)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: `${COLORS.outlineVariant}20`,
    padding: 24,
    gap: 20,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 30,
  },
  fieldGroup: { gap: 8 },
  fieldLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2.5,
    color: COLORS.onSurfaceVariant,
    textTransform: 'uppercase',
    marginLeft: 4,
  },
  input: {
    backgroundColor: COLORS.surfaceContainerHighest,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    fontSize: 15,
    color: '#ffffff',
    minHeight: 56,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  inputText: { fontSize: 15, color: '#ffffff', flex: 1 },
  placeholderText: { fontSize: 15, color: 'rgba(255,255,255,0.25)', flex: 1 },
  passwordWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerHighest,
    borderRadius: 12,
    paddingHorizontal: 20,
    minHeight: 56,
  },
  eyeButton: {
    width: 40,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  roleToggle: {
    flexDirection: 'row',
    gap: 12,
  },
  roleOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.surfaceContainerHighest,
    borderRadius: 12,
    paddingVertical: 14,
    minHeight: 48,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  roleOptionActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  roleText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  roleTextActive: { color: '#000000' },
  submitButton: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  submitGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    minHeight: 56,
  },
  submitText: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 3,
    color: '#000000',
    textTransform: 'uppercase',
  },
  loginRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 4 },
  loginText: { fontSize: 13, color: COLORS.onSurfaceVariant },
  loginLink: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    textDecorationLine: 'underline',
  },

  // Modals
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
  modalContent: {
    width: '100%',
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.onSurface, marginBottom: 16 },
  modalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginBottom: 4,
  },
  modalItemActive: { backgroundColor: `${COLORS.primary}10` },
  modalItemText: { fontSize: 14, color: COLORS.onSurface, flex: 1 },
  modalItemTextActive: { color: COLORS.primary, fontWeight: '600' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerHighest,
    borderRadius: 12,
    paddingHorizontal: 16,
    minHeight: 48,
    marginBottom: 12,
    gap: 10,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#ffffff', minHeight: 48 },
});
