// src/screens/LoginScreen.js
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
import { validateLoginForm } from '../utils/validation';

const { width, height } = Dimensions.get('window');

// ── Floating particle dots for background ambiance ──
function Particle({ delay, x, size, duration }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration, delay, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x,
        bottom: -10,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: ACCENT,
        opacity: anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0.25, 0] }),
        transform: [
          { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [0, -height * 0.6] }) },
        ],
      }}
    />
  );
}

const PARTICLES = [
  { delay: 0,    x: width * 0.1,  size: 4,  duration: 5000 },
  { delay: 1200, x: width * 0.3,  size: 3,  duration: 6500 },
  { delay: 2500, x: width * 0.55, size: 5,  duration: 5800 },
  { delay: 700,  x: width * 0.75, size: 3,  duration: 7000 },
  { delay: 3000, x: width * 0.88, size: 4,  duration: 5200 },
];

const ACCENT      = COLORS.accent  || '#00E5CC';
const BG          = COLORS.bg      || '#0A0E1A';
const CARD        = COLORS.card    || '#111827';
const BORDER      = COLORS.border  || '#1E2D40';
const MUTED       = COLORS.muted   || '#5A7080';
const TEXT        = COLORS.text    || '#E8F0FE';
const ACCENT_GLOW = COLORS.accentGlow || 'rgba(0,229,204,0.08)';

export default function LoginScreen({ onLoginSuccess, onGoRegister }) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors]     = useState({});
  const [focused, setFocused]   = useState(null);

  // Entrance animations
  const logoAnim  = useRef(new Animated.Value(0)).current;
  const cardAnim  = useRef(new Animated.Value(0)).current;
  const cardSlide = useRef(new Animated.Value(40)).current;
  const scanAnim  = useRef(new Animated.Value(0)).current;
  const glowAnim  = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.stagger(160, [
      Animated.timing(logoAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(cardAnim,  { toValue: 1, duration: 550, useNativeDriver: true }),
        Animated.timing(cardSlide, { toValue: 0, duration: 550, useNativeDriver: true }),
      ]),
    ]).start();

    // Scanning line loop
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanAnim, { toValue: 1, duration: 2200, useNativeDriver: true }),
        Animated.timing(scanAnim, { toValue: 0, duration: 0,    useNativeDriver: true }),
      ])
    ).start();

    // Glow pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1,   duration: 1800, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.5, duration: 1800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const clearError = (field) => setErrors((prev) => ({ ...prev, [field]: '' }));

  const handleLogin = () => {
    const { isValid, errors: formErrors } = validateLoginForm(email, password);
    if (!isValid) { setErrors(formErrors); return; }
    onLoginSuccess({ name: email.split('@')[0], email: email.trim() });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: BG }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
    >
      {/* Background particles */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {PARTICLES.map((p, i) => <Particle key={i} {...p} />)}

        {/* Radial glow behind logo */}
        <Animated.View
          style={[styles.bgGlow, { opacity: glowAnim }]}
          pointerEvents="none"
        />

        {/* Horizontal grid lines */}
        {[...Array(8)].map((_, i) => (
          <View
            key={i}
            style={[styles.bgGrid, { top: i * (height / 8) }]}
            pointerEvents="none"
          />
        ))}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Logo / Header ── */}
        <Animated.View style={[styles.header, { opacity: logoAnim, transform: [{ scale: logoAnim.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }] }]}>
          {/* Shield with scan line */}
          <View style={styles.logoOuter}>
            <Animated.View style={[styles.logoGlowRing, { opacity: glowAnim }]} />
            <View style={styles.logoBox}>
              <Text style={styles.logoIcon}>🛡️</Text>
              {/* Scanning line */}
              <Animated.View
                style={[
                  styles.scanLine,
                  {
                    transform: [{
                      translateY: scanAnim.interpolate({ inputRange: [0, 1], outputRange: [-36, 36] }),
                    }],
                  },
                ]}
              />
            </View>
          </View>

          <Text style={styles.appTitle}>
            <Text style={styles.appTitleAccent}>SECURE</Text>
            <Text style={styles.appTitleDim}>GUARD</Text>
          </Text>
          <Text style={styles.appSub}>Encrypted · Private · Trusted</Text>

          {/* Security badges */}
          <View style={styles.badgeRow}>
            {['AES-256', 'ZERO-LOG', 'E2E'].map((b) => (
              <View key={b} style={styles.badge}>
                <Text style={styles.badgeText}>{b}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* ── Login Card ── */}
        <Animated.View
          style={[
            styles.card,
            {
              opacity: cardAnim,
              transform: [{ translateY: cardSlide }],
            },
          ]}
        >
          {/* Card top accent bar */}
          <View style={styles.cardTopBar} />

          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.cardTitle}>Masuk ke Akun</Text>
              <Text style={styles.cardSub}>Selamat datang kembali, Bro🦾🔥

</Text>
            </View>
            <View style={styles.lockChip}>
              <Text style={styles.lockChipText}>🔒</Text>
            </View>
          </View>

          {/* Email Field */}
          <View style={styles.fieldWrapper}>
            <Text style={styles.fieldLabel}>EMAIL ADDRESS</Text>
            <View style={[styles.fieldBox, focused === 'email' && styles.fieldBoxFocused]}>
              <Text style={styles.fieldPrefix}>@</Text>
              <InputField
                value={email}
                onChangeText={(t) => { setEmail(t); clearError('email'); }}
                placeholder="nama@email.com"
                keyboardType="email-address"
                error={errors.email}
                onFocus={() => setFocused('email')}
                onBlur={() => setFocused(null)}
                style={styles.fieldInput}
                placeholderTextColor={MUTED}
              />
            </View>
            {errors.email ? <Text style={styles.errorText}>⚠ {errors.email}</Text> : null}
          </View>

          {/* Password Field */}
          <View style={styles.fieldWrapper}>
            <Text style={styles.fieldLabel}>PASSWORD</Text>
            <View style={[styles.fieldBox, focused === 'password' && styles.fieldBoxFocused]}>
              <Text style={styles.fieldPrefix}>••</Text>
              <InputField
                value={password}
                onChangeText={(t) => { setPassword(t); clearError('password'); }}
                placeholder="Minimal 6 karakter"
                secureTextEntry
                error={errors.password}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                onFocus={() => setFocused('password')}
                onBlur={() => setFocused(null)}
                style={styles.fieldInput}
                placeholderTextColor={MUTED}
              />
            </View>
            {errors.password ? <Text style={styles.errorText}>⚠ {errors.password}</Text> : null}
          </View>

          {/* Login Button */}
          <TouchableOpacity style={styles.btnPrimary} onPress={handleLogin} activeOpacity={0.88}>
            <Animated.View style={[styles.btnGlow, { opacity: glowAnim }]} />
            <Text style={styles.btnPrimaryText}>MASUK SEKARANG</Text>
            <Text style={styles.btnPrimaryArrow}>→</Text>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.divLine} />
            <View style={styles.divOrBox}>
              <Text style={styles.divText}>atau</Text>
            </View>
            <View style={styles.divLine} />
          </View>

          {/* Register Button */}
          <TouchableOpacity style={styles.btnSecondary} onPress={onGoRegister} activeOpacity={0.85}>
            <Text style={styles.btnSecondaryText}>Belum punya akun?</Text>
            <Text style={styles.btnSecondaryAccent}> Daftar Sekarang</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* ── Footnote ── */}
        <Text style={styles.footnote}>
          Dengan masuk, kamu menyetujui{' '}
          <Text style={styles.footnoteLink}>Syarat & Ketentuan</Text>
          {' '}kami.
        </Text>
        <Text style={styles.footerBrand}>SecureGuard v2.0 • End-to-End Protected</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: BG },
  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 40,
    backgroundColor: 'transparent',
  },

  // Background
  bgGlow: {
    position: 'absolute',
    top: -80,
    alignSelf: 'center',
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: ACCENT,
    opacity: 0.06,
  },
  bgGrid: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: ACCENT,
    opacity: 0.03,
  },

  // ── Header ──
  header: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 28,
  },
  logoOuter: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  logoGlowRing: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: ACCENT,
    opacity: 0.1,
  },
  logoBox: {
    width: 80,
    height: 80,
    borderRadius: 22,
    backgroundColor: CARD,
    borderWidth: 1.5,
    borderColor: ACCENT,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logoIcon: { fontSize: 38, zIndex: 1 },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: ACCENT,
    opacity: 0.7,
    zIndex: 2,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 6,
    marginBottom: 6,
  },
  appTitleAccent: { color: ACCENT },
  appTitleDim:    { color: 'rgba(232,240,254,0.45)' },
  appSub: {
    fontSize: 11,
    color: MUTED,
    letterSpacing: 3,
    fontWeight: '600',
    marginBottom: 16,
  },
  badgeRow: { flexDirection: 'row', gap: 8 },
  badge: {
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(0,229,204,0.25)',
    backgroundColor: 'rgba(0,229,204,0.06)',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: ACCENT,
    letterSpacing: 1.5,
  },

  // ── Card ──
  card: {
    backgroundColor: CARD,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: 22,
    paddingBottom: 26,
    paddingTop: 0,
    marginBottom: 18,
    overflow: 'hidden',
  },
  cardTopBar: {
    height: 3,
    backgroundColor: ACCENT,
    marginHorizontal: -22,
    marginBottom: 24,
    opacity: 0.85,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 22,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: TEXT,
    letterSpacing: -0.3,
  },
  cardSub: {
    fontSize: 13,
    color: MUTED,
    marginTop: 3,
  },
  lockChip: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: ACCENT_GLOW,
    borderWidth: 1,
    borderColor: 'rgba(0,229,204,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockChipText: { fontSize: 18 },

  // ── Field ──
  fieldWrapper: { marginBottom: 14 },
  fieldLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: MUTED,
    letterSpacing: 2,
    marginBottom: 7,
  },
  fieldBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D1420',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: BORDER,
    paddingLeft: 14,
    overflow: 'hidden',
    minHeight: 50,
  },
  fieldBoxFocused: {
    borderColor: ACCENT,
    backgroundColor: 'rgba(0,229,204,0.04)',
  },
  fieldPrefix: {
    fontSize: 16,
    color: ACCENT,
    fontWeight: '700',
    marginRight: 10,
    opacity: 0.7,
  },
  fieldInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 14,
    color: TEXT,
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  errorText: {
    fontSize: 11,
    color: '#FF5C5C',
    marginTop: 5,
    fontWeight: '600',
  },

  // ── Primary Button ──
  btnPrimary: {
    backgroundColor: ACCENT,
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    overflow: 'hidden',
    shadowColor: ACCENT,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 8,
  },
  btnGlow: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: '60%',
    backgroundColor: '#fff',
    opacity: 0.1,
  },
  btnPrimaryText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#060D18',
    letterSpacing: 3,
  },
  btnPrimaryArrow: {
    fontSize: 16,
    fontWeight: '900',
    color: '#060D18',
    marginLeft: 10,
  },

  // ── Divider ──
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  divLine: { flex: 1, height: 1, backgroundColor: BORDER },
  divOrBox: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BORDER,
    marginHorizontal: 10,
  },
  divText: { fontSize: 11, color: MUTED, fontWeight: '600' },

  // ── Secondary Button ──
  btnSecondary: {
    borderRadius: 13,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  btnSecondaryText: { fontSize: 13, color: MUTED, fontWeight: '600' },
  btnSecondaryAccent: { fontSize: 13, color: ACCENT, fontWeight: '700' },

  // ── Footer ──
  footnote: {
    textAlign: 'center',
    fontSize: 11,
    color: MUTED,
    opacity: 0.7,
    marginBottom: 6,
  },
  footnoteLink: { color: ACCENT, fontWeight: '700' },
  footerBrand: {
    textAlign: 'center',
    fontSize: 10,
    color: MUTED,
    opacity: 0.4,
    letterSpacing: 0.5,
  },
});