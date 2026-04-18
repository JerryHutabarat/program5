// src/screens/RegisterScreen.js
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Dimensions,
} from 'react-native';
import InputField from '../components/InputField';
import COLORS from '../constants/colors';
import { validateRegisterForm } from '../utils/validation';

const { width, height } = Dimensions.get('window');

const ACCENT      = COLORS.accent      || '#00E5CC';
const BG          = COLORS.bg          || '#0A0E1A';
const CARD        = COLORS.card        || '#111827';
const BORDER      = COLORS.border      || '#1E2D40';
const MUTED       = COLORS.muted       || '#5A7080';
const TEXT        = COLORS.text        || '#E8F0FE';
const ERROR       = COLORS.error       || '#FF5C5C';
const ACCENT_GLOW = COLORS.accentGlow  || 'rgba(0,229,204,0.08)';

// ── Step indicator data ──
const STEPS = [
  { id: 1, label: 'IDENTITAS' },
  { id: 2, label: 'AKUN' },
  { id: 3, label: 'KEAMANAN' },
];

// ── Form fields per step ──
const STEP_FIELDS = {
  1: ['name', 'phone'],
  2: ['email'],
  3: ['password', 'confirmPassword'],
};

// ── Single smart field row ──
function FieldRow({ prefix, label, children, error, focused }) {
  return (
    <View style={fr.wrapper}>
      <View style={fr.labelRow}>
        <Text style={fr.label}>{label}</Text>
        {error ? <Text style={fr.err}>⚠ {error}</Text> : null}
      </View>
      <View style={[fr.box, focused && fr.boxFocused, error && fr.boxError]}>
        {prefix ? <Text style={fr.prefix}>{prefix}</Text> : null}
        {children}
      </View>
    </View>
  );
}
const fr = StyleSheet.create({
  wrapper: { marginBottom: 14 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 },
  label:  { fontSize: 9,  fontWeight: '800', color: MUTED,  letterSpacing: 2 },
  err:    { fontSize: 10, fontWeight: '700', color: ERROR,  letterSpacing: 0.5 },
  box:    {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0D1420', borderRadius: 13,
    borderWidth: 1, borderColor: BORDER,
    paddingLeft: 14, minHeight: 50, overflow: 'hidden',
  },
  boxFocused: { borderColor: ACCENT, backgroundColor: 'rgba(0,229,204,0.04)' },
  boxError:   { borderColor: 'rgba(255,92,92,0.5)' },
  prefix: { fontSize: 15, color: ACCENT, fontWeight: '700', marginRight: 10, opacity: 0.7 },
});

export default function RegisterScreen({ onRegisterSuccess, onGoLogin }) {
  const [step, setStep]                     = useState(1);
  const [name, setName]                     = useState('');
  const [email, setEmail]                   = useState('');
  const [phone, setPhone]                   = useState('');
  const [password, setPassword]             = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors]                 = useState({});
  const [focused, setFocused]               = useState(null);

  // Animations
  const headerAnim  = useRef(new Animated.Value(0)).current;
  const cardAnim    = useRef(new Animated.Value(0)).current;
  const cardSlide   = useRef(new Animated.Value(40)).current;
  const glowAnim    = useRef(new Animated.Value(0.5)).current;
  const scanAnim    = useRef(new Animated.Value(0)).current;
  const stepAnim    = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(150, [
      Animated.timing(headerAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(cardAnim,  { toValue: 1, duration: 550, useNativeDriver: true }),
        Animated.timing(cardSlide, { toValue: 0, duration: 550, useNativeDriver: true }),
      ]),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(scanAnim,  { toValue: 1, duration: 2200, useNativeDriver: true }),
        Animated.timing(scanAnim,  { toValue: 0, duration: 0,    useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1,   duration: 1800, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.5, duration: 1800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // Progress bar animate on step change
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: (step - 1) / (STEPS.length - 1),
      duration: 400,
      useNativeDriver: false,
    }).start();

    Animated.sequence([
      Animated.timing(stepAnim, { toValue: 0, duration: 100, useNativeDriver: true }),
      Animated.timing(stepAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();
  }, [step]);

  const clearError = (field) => setErrors((prev) => ({ ...prev, [field]: '' }));

  const validateStep = () => {
    const stepErrors = {};
    if (step === 1) {
      if (!name.trim())              stepErrors.name  = 'Nama wajib diisi';
      if (!phone || phone.length < 10) stepErrors.phone = 'Min. 10 digit';
    }
    if (step === 2) {
      if (!email.trim() || !email.includes('@')) stepErrors.email = 'Email tidak valid';
    }
    if (step === 3) {
      if (!password || password.length < 6)        stepErrors.password = 'Min. 6 karakter';
      if (password !== confirmPassword) stepErrors.confirmPassword = 'Password tidak cocok';
    }
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    if (step < STEPS.length) { setStep(step + 1); return; }
    const { isValid, errors: formErrors } = validateRegisterForm({ name, email, phone, password, confirmPassword });
    if (!isValid) { setErrors(formErrors); return; }
    onRegisterSuccess({ name: name.trim(), email: email.trim() });
  };

  const handleBack = () => { if (step > 1) setStep(step - 1); };

  const passwordsMatch    = password && confirmPassword && password === confirmPassword;
  const passwordsMismatch = password && confirmPassword && password !== confirmPassword;

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: BG }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
    >
      {/* ── Background atmosphere ── */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Animated.View style={[styles.bgGlow, { opacity: glowAnim }]} />
        {[...Array(7)].map((_, i) => (
          <View key={i} style={[styles.bgGrid, { top: i * (height / 7) }]} />
        ))}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header / Logo ── */}
        <Animated.View style={[styles.header, {
          opacity: headerAnim,
          transform: [{ scale: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }]
        }]}>
          <View style={styles.logoOuter}>
            <Animated.View style={[styles.logoGlowRing, { opacity: glowAnim }]} />
            <View style={styles.logoBox}>
              <Text style={styles.logoIcon}>🛡️</Text>
              <Animated.View style={[styles.scanLine, {
                transform: [{
                  translateY: scanAnim.interpolate({ inputRange: [0, 1], outputRange: [-36, 36] })
                }]
              }]} />
            </View>
          </View>
          <Text style={styles.appTitle}>
            <Text style={styles.appTitleAccent}>SECURE</Text>
            <Text style={styles.appTitleDim}>GUARD</Text>
          </Text>
          <Text style={styles.appSub}>Daftar & lindungi identitasmu</Text>
        </Animated.View>

        {/* ── Step Wizard Card ── */}
        <Animated.View style={[styles.card, {
          opacity: cardAnim,
          transform: [{ translateY: cardSlide }],
        }]}>
          {/* Progress bar */}
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
          </View>

          {/* Step indicators */}
          <View style={styles.stepRow}>
            {STEPS.map((s) => {
              const done    = step > s.id;
              const current = step === s.id;
              return (
                <View key={s.id} style={styles.stepItem}>
                  <View style={[
                    styles.stepCircle,
                    current && styles.stepCircleCurrent,
                    done    && styles.stepCircleDone,
                  ]}>
                    <Text style={[
                      styles.stepNum,
                      (current || done) && styles.stepNumActive,
                    ]}>
                      {done ? '✓' : s.id}
                    </Text>
                  </View>
                  <Text style={[
                    styles.stepLabel,
                    current && styles.stepLabelCurrent,
                    done    && styles.stepLabelDone,
                  ]}>
                    {s.label}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Card header */}
          <Animated.View style={{ opacity: stepAnim }}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardStep}>LANGKAH {step} DARI {STEPS.length}</Text>
                <Text style={styles.cardTitle}>
                  {step === 1 ? 'Identitas Diri'
                  : step === 2 ? 'Alamat Email'
                  : 'Buat Password'}
                </Text>
                <Text style={styles.cardSub}>
                  {step === 1 ? 'Siapa kamu, Bro🔥?'
                  : step === 2 ? 'Email untuk verifikasi akun'
                  : 'Buat password yang kuat 🔐'}
                </Text>
              </View>
              <View style={styles.stepIconChip}>
                <Text style={styles.stepIconEmoji}>
                  {step === 1 ? '👤' : step === 2 ? '📧' : '🔑'}
                </Text>
              </View>
            </View>

            {/* ── Step 1: Identitas ── */}
            {step === 1 && (
              <View>
                <FieldRow prefix="✦" label="NAMA LENGKAP" error={errors.name} focused={focused === 'name'}>
                  <InputField
                    value={name}
                    onChangeText={(t) => { setName(t); clearError('name'); }}
                    placeholder="Nama kamu"
                    autoCapitalize="words"
                    style={styles.fieldInput}
                    placeholderTextColor={MUTED}
                    onFocus={() => setFocused('name')}
                    onBlur={() => setFocused(null)}
                  />
                </FieldRow>
                <FieldRow prefix="📞" label="NOMOR HP" error={errors.phone} focused={focused === 'phone'}>
                  <InputField
                    value={phone}
                    onChangeText={(t) => { setPhone(t.replace(/\D/g, '')); clearError('phone'); }}
                    placeholder="08xxxxxxxxxx"
                    keyboardType="phone-pad"
                    maxLength={15}
                    style={styles.fieldInput}
                    placeholderTextColor={MUTED}
                    onFocus={() => setFocused('phone')}
                    onBlur={() => setFocused(null)}
                  />
                </FieldRow>
              </View>
            )}

            {/* ── Step 2: Email ── */}
            {step === 2 && (
              <View>
                <FieldRow prefix="@" label="EMAIL ADDRESS" error={errors.email} focused={focused === 'email'}>
                  <InputField
                    value={email}
                    onChangeText={(t) => { setEmail(t); clearError('email'); }}
                    placeholder="nama@email.com"
                    keyboardType="email-address"
                    style={styles.fieldInput}
                    placeholderTextColor={MUTED}
                    onFocus={() => setFocused('email')}
                    onBlur={() => setFocused(null)}
                  />
                </FieldRow>
                <View style={styles.emailHint}>
                  <Text style={styles.emailHintIcon}>ℹ</Text>
                  <Text style={styles.emailHintText}>Email digunakan untuk verifikasi & pemulihan akun kamu.</Text>
                </View>
              </View>
            )}

            {/* ── Step 3: Password ── */}
            {step === 3 && (
              <View>
                <FieldRow prefix="••" label="PASSWORD" error={errors.password} focused={focused === 'password'}>
                  <InputField
                    value={password}
                    onChangeText={(t) => { setPassword(t); clearError('password'); clearError('confirmPassword'); }}
                    placeholder="Minimal 6 karakter"
                    secureTextEntry
                    style={styles.fieldInput}
                    placeholderTextColor={MUTED}
                    onFocus={() => setFocused('password')}
                    onBlur={() => setFocused(null)}
                  />
                </FieldRow>

                {/* Strength bar */}
                {password.length > 0 && (
                  <View style={styles.strengthRow}>
                    {[1, 2, 3, 4].map((i) => {
                      const filled = password.length >= i * 3;
                      const color  = password.length >= 12 ? ACCENT
                                   : password.length >= 8  ? '#FFD166'
                                   : ERROR;
                      return (
                        <View key={i} style={[styles.strengthSeg, filled && { backgroundColor: color }]} />
                      );
                    })}
                    <Text style={styles.strengthLabel}>
                      {password.length < 6  ? 'Lemah'
                      : password.length < 9 ? 'Cukup'
                      : password.length < 12 ? 'Kuat'
                      : 'Sangat Kuat'}
                    </Text>
                  </View>
                )}

                <FieldRow prefix="✓" label="KONFIRMASI PASSWORD" error={errors.confirmPassword} focused={focused === 'confirm'}>
                  <InputField
                    value={confirmPassword}
                    onChangeText={(t) => { setConfirmPassword(t); clearError('confirmPassword'); }}
                    placeholder="Ulangi password kamu"
                    secureTextEntry
                    returnKeyType="done"
                    onSubmitEditing={handleNext}
                    style={styles.fieldInput}
                    placeholderTextColor={MUTED}
                    onFocus={() => setFocused('confirm')}
                    onBlur={() => setFocused(null)}
                  />
                </FieldRow>

                {/* Match indicator */}
                {(passwordsMatch || passwordsMismatch) && (
                  <View style={styles.matchRow}>
                    <Text style={passwordsMatch ? styles.matchOk : styles.matchFail}>
                      {passwordsMatch ? '✅  Password cocok!' : '❌  Password tidak cocok'}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </Animated.View>

          {/* ── Navigation buttons ── */}
          <View style={styles.btnRow}>
            {step > 1 ? (
              <TouchableOpacity style={styles.btnBack} onPress={handleBack} activeOpacity={0.8}>
                <Text style={styles.btnBackText}>← KEMBALI</Text>
              </TouchableOpacity>
            ) : <View style={{ flex: 1 }} />}

            <TouchableOpacity style={styles.btnNext} onPress={handleNext} activeOpacity={0.88}>
              <Animated.View style={[styles.btnGlow, { opacity: glowAnim }]} />
              <Text style={styles.btnNextText}>
                {step < STEPS.length ? 'LANJUT' : 'DAFTAR'}
              </Text>
              <Text style={styles.btnNextArrow}>
                {step < STEPS.length ? '→' : '🚀'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Divider & Login link */}
          <View style={styles.divider}>
            <View style={styles.divLine} />
            <View style={styles.divOrBox}>
              <Text style={styles.divText}>sudah punya akun?</Text>
            </View>
            <View style={styles.divLine} />
          </View>

          <TouchableOpacity style={styles.btnSecondary} onPress={onGoLogin} activeOpacity={0.85}>
            <Text style={styles.btnSecondaryText}>Sudah punya akun?</Text>
            <Text style={styles.btnSecondaryAccent}> Masuk Sekarang</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Footer */}
        <Text style={styles.footnote}>
          Dengan mendaftar, kamu menyetujui{' '}
          <Text style={styles.footnoteLink}>Syarat & Ketentuan</Text> kami.
        </Text>
        <Text style={styles.footerBrand}>SecureGuard v2.0 • End-to-End Protected</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: BG },
  container: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 48, backgroundColor: 'transparent' },

  // Background
  bgGlow: {
    position: 'absolute', top: -60, alignSelf: 'center',
    width: 320, height: 320, borderRadius: 160,
    backgroundColor: ACCENT, opacity: 0.05,
  },
  bgGrid: {
    position: 'absolute', left: 0, right: 0, height: 1,
    backgroundColor: ACCENT, opacity: 0.025,
  },

  // ── Header ──
  header: { alignItems: 'center', paddingTop: 52, paddingBottom: 22 },
  logoOuter: { alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  logoGlowRing: {
    position: 'absolute', width: 110, height: 110, borderRadius: 55,
    backgroundColor: ACCENT, opacity: 0.1,
  },
  logoBox: {
    width: 80, height: 80, borderRadius: 22,
    backgroundColor: CARD, borderWidth: 1.5, borderColor: ACCENT,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  logoIcon: { fontSize: 38, zIndex: 1 },
  scanLine: {
    position: 'absolute', left: 0, right: 0, height: 2,
    backgroundColor: ACCENT, opacity: 0.7, zIndex: 2,
  },
  appTitle: { fontSize: 28, fontWeight: '900', letterSpacing: 6, marginBottom: 5 },
  appTitleAccent: { color: ACCENT },
  appTitleDim:    { color: 'rgba(232,240,254,0.45)' },
  appSub: { fontSize: 11, color: MUTED, letterSpacing: 2.5, fontWeight: '600' },

  // ── Card ──
  card: {
    backgroundColor: CARD, borderRadius: 24, borderWidth: 1, borderColor: BORDER,
    paddingHorizontal: 22, paddingBottom: 24, paddingTop: 0, marginBottom: 18, overflow: 'hidden',
  },

  // Progress bar
  progressTrack: { height: 3, backgroundColor: BORDER, marginHorizontal: -22, marginBottom: 22 },
  progressFill:  { height: '100%', backgroundColor: ACCENT, opacity: 0.9 },

  // Step indicators
  stepRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 22 },
  stepItem: { alignItems: 'center', flex: 1 },
  stepCircle: {
    width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: BORDER,
    backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center', marginBottom: 5,
  },
  stepCircleCurrent: { borderColor: ACCENT, backgroundColor: 'rgba(0,229,204,0.12)' },
  stepCircleDone:    { borderColor: ACCENT, backgroundColor: ACCENT },
  stepNum:       { fontSize: 11, fontWeight: '800', color: MUTED },
  stepNumActive: { color: CARD },
  stepLabel:        { fontSize: 8, fontWeight: '800', color: MUTED, letterSpacing: 1.5 },
  stepLabelCurrent: { color: ACCENT },
  stepLabelDone:    { color: ACCENT, opacity: 0.6 },

  // Card header
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  cardStep:  { fontSize: 9,  fontWeight: '800', color: MUTED, letterSpacing: 2, marginBottom: 4 },
  cardTitle: { fontSize: 22, fontWeight: '800', color: TEXT,  letterSpacing: -0.3 },
  cardSub:   { fontSize: 13, color: MUTED, marginTop: 3 },
  stepIconChip: {
    width: 42, height: 42, borderRadius: 13,
    backgroundColor: ACCENT_GLOW, borderWidth: 1, borderColor: 'rgba(0,229,204,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  stepIconEmoji: { fontSize: 20 },

  // Input
  fieldInput: {
    flex: 1, paddingVertical: 14, fontSize: 14, color: TEXT,
    backgroundColor: 'transparent', borderWidth: 0,
  },

  // Email hint
  emailHint: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: 'rgba(0,229,204,0.05)', borderRadius: 10,
    borderWidth: 1, borderColor: 'rgba(0,229,204,0.12)',
    padding: 12, marginBottom: 4,
  },
  emailHintIcon: { fontSize: 13, color: ACCENT, marginRight: 8, marginTop: 1 },
  emailHintText: { fontSize: 12, color: MUTED, flex: 1, lineHeight: 18 },

  // Strength meter
  strengthRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, gap: 4 },
  strengthSeg: {
    flex: 1, height: 4, borderRadius: 2,
    backgroundColor: BORDER,
  },
  strengthLabel: { fontSize: 10, fontWeight: '700', color: MUTED, marginLeft: 8, width: 70 },

  // Match indicator
  matchRow: { marginBottom: 12, paddingHorizontal: 2 },
  matchOk:   { fontSize: 12, color: ACCENT, fontWeight: '700' },
  matchFail: { fontSize: 12, color: ERROR,  fontWeight: '700' },

  // Buttons
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 10, marginBottom: 0 },
  btnBack: {
    flex: 1, borderRadius: 14, paddingVertical: 15,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: BORDER,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  btnBackText: { fontSize: 12, fontWeight: '800', color: MUTED, letterSpacing: 2 },
  btnNext: {
    flex: 2, backgroundColor: ACCENT, borderRadius: 14, paddingVertical: 15,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
    shadowColor: ACCENT, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 14, elevation: 8,
  },
  btnGlow: {
    position: 'absolute', top: 0, left: 0, right: 0,
    height: '60%', backgroundColor: '#fff', opacity: 0.1,
  },
  btnNextText:  { fontSize: 13, fontWeight: '900', color: '#060D18', letterSpacing: 3 },
  btnNextArrow: { fontSize: 15, fontWeight: '900', color: '#060D18', marginLeft: 8 },

  // Divider
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  divLine:  { flex: 1, height: 1, backgroundColor: BORDER },
  divOrBox: {
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 8,
    borderWidth: 1, borderColor: BORDER, marginHorizontal: 10,
  },
  divText: { fontSize: 10, color: MUTED, fontWeight: '600' },

  // Secondary btn
  btnSecondary: {
    borderRadius: 13, paddingVertical: 14, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: BORDER, backgroundColor: 'rgba(255,255,255,0.02)',
  },
  btnSecondaryText:   { fontSize: 13, color: MUTED,  fontWeight: '600' },
  btnSecondaryAccent: { fontSize: 13, color: ACCENT, fontWeight: '700' },

  // Footer
  footnote:    { textAlign: 'center', fontSize: 11, color: MUTED, opacity: 0.7, marginBottom: 6 },
  footnoteLink: { color: ACCENT, fontWeight: '700' },
  footerBrand: { textAlign: 'center', fontSize: 10, color: MUTED, opacity: 0.4, letterSpacing: 0.5 },
});