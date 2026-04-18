// src/screens/HomeScreen.js
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Animated,
  Dimensions,
} from 'react-native';
import COLORS from '../constants/colors';

const { width } = Dimensions.get('window');

const ACCENT      = COLORS.accent      || '#00E5CC';
const BG          = COLORS.bg          || '#0A0E1A';
const CARD        = COLORS.card        || '#111827';
const BORDER      = COLORS.border      || '#1E2D40';
const MUTED       = COLORS.muted       || '#5A7080';
const TEXT        = COLORS.text        || '#E8F0FE';
const ERROR       = COLORS.error       || '#FF5C5C';
const ACCENT_GLOW = COLORS.accentGlow  || 'rgba(0,229,204,0.08)';

const FEATURES = [
  { icon: '🔒', title: 'End-to-End Encrypted', desc: 'AES-256',       value: '100%', color: '#00E5CC' },
  { icon: '🛡️', title: 'Zero Data Breach',     desc: 'Firewall aktif', value: '0',    color: '#6C63FF' },
  { icon: '🕵️', title: 'Private by Default',   desc: 'No-log policy', value: 'ON',   color: '#FFD166' },
  { icon: '⚡',  title: 'Real-Time Secure',     desc: 'Latensi <2ms',  value: '↑↑',  color: '#06D6A0' },
];

// ── Circular score ring ──
function ScoreRing({ anim }) {
  return (
    <View style={ring.container}>
      <View style={ring.track} />
      <Animated.View style={[ring.arcFill, {
        transform: [{
          rotate: anim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '353deg'] }),
        }],
      }]} />
      <View style={ring.inner}>
        <Text style={ring.num}>98</Text>
        <Text style={ring.sub}>/100</Text>
      </View>
    </View>
  );
}
const ring = StyleSheet.create({
  container: { width: 112, height: 112, alignItems: 'center', justifyContent: 'center' },
  track: {
    position: 'absolute', width: 112, height: 112, borderRadius: 56,
    borderWidth: 7, borderColor: BORDER,
  },
  arcFill: {
    position: 'absolute', width: 112, height: 112, borderRadius: 56,
    borderWidth: 7,
    borderColor: 'transparent',
    borderTopColor: ACCENT,
    borderRightColor: ACCENT,
  },
  inner: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: '#0C1220',
    alignItems: 'center', justifyContent: 'center',
  },
  num: { fontSize: 26, fontWeight: '900', color: ACCENT, lineHeight: 30 },
  sub: { fontSize: 11, fontWeight: '700', color: MUTED },
});

// ── Horizontal feature card ──
function FeatureCard({ icon, title, desc, value, color, index }) {
  const fade  = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(28)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade,  { toValue: 1, duration: 420, delay: 600 + index * 100, useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 420, delay: 600 + index * 100, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[fc.card, { opacity: fade, transform: [{ translateX: slide }] }]}>
      <View style={[fc.bar, { backgroundColor: color }]} />
      <View style={[fc.iconWrap, { backgroundColor: color + '1A' }]}>
        <Text style={fc.icon}>{icon}</Text>
      </View>
      <View style={fc.text}>
        <Text style={fc.title}>{title}</Text>
        <Text style={fc.desc}>{desc}</Text>
      </View>
      <View style={[fc.badge, { backgroundColor: color + '1A', borderColor: color + '44' }]}>
        <Text style={[fc.badgeVal, { color }]}>{value}</Text>
      </View>
    </Animated.View>
  );
}
const fc = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: CARD, borderRadius: 16, borderWidth: 1, borderColor: BORDER,
    marginHorizontal: 16, marginBottom: 10, overflow: 'hidden',
    paddingVertical: 14, paddingRight: 16,
  },
  bar:      { width: 3, alignSelf: 'stretch', marginRight: 14, borderRadius: 2 },
  iconWrap: { width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  icon:     { fontSize: 22 },
  text:     { flex: 1 },
  title:    { fontSize: 13, fontWeight: '800', color: TEXT, marginBottom: 3 },
  desc:     { fontSize: 11, color: MUTED },
  badge:    { borderRadius: 8, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 6, minWidth: 44, alignItems: 'center' },
  badgeVal: { fontSize: 13, fontWeight: '900' },
});

export default function HomeScreen({ user, onLogout }) {
  const heroAnim  = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const scoreAnim = useRef(new Animated.Value(0)).current;
  const scoreScale= useRef(new Animated.Value(0.75)).current;
  const barAnim   = useRef(new Animated.Value(0)).current;
  const glowAnim  = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.timing(heroAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();

    Animated.loop(Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 1.3, duration: 1100, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 1,   duration: 1100, useNativeDriver: true }),
    ])).start();

    Animated.loop(Animated.sequence([
      Animated.timing(glowAnim, { toValue: 1,   duration: 1800, useNativeDriver: true }),
      Animated.timing(glowAnim, { toValue: 0.5, duration: 1800, useNativeDriver: true }),
    ])).start();

    Animated.sequence([
      Animated.delay(350),
      Animated.parallel([
        Animated.timing(scoreAnim,  { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.spring(scoreScale, { toValue: 1, friction: 7, tension: 80, useNativeDriver: true }),
        Animated.timing(barAnim,    { toValue: 1, duration: 1000, useNativeDriver: false }),
      ]),
    ]).start();
  }, []);

  const barW = barAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '98%'] });

  return (
    <SafeAreaView style={s.safeArea}>
      <ScrollView style={s.scroll} contentContainerStyle={s.container} showsVerticalScrollIndicator={false}>

        {/* Top Bar */}
        <View style={s.topBar}>
          <View>
            <Text style={s.brand}>SECURE</Text>
            <Text style={s.brandSub}>GUARD</Text>
          </View>
          <View style={s.liveChip}>
            <Animated.View style={[s.liveDot, { transform: [{ scale: pulseAnim }] }]} />
            <Text style={s.liveText}>LIVE</Text>
          </View>
        </View>

        {/* Hero Banner */}
        <Animated.View style={[s.banner, {
          opacity: heroAnim,
          transform: [{ translateY: heroAnim.interpolate({ inputRange: [0,1], outputRange: [20,0] }) }],
        }]}>
          <View style={s.gridLines} pointerEvents="none">
            {[...Array(5)].map((_,i) => <View key={i} style={[s.gridLine, { top: i*30 }]} />)}
          </View>
          <View style={s.protectedBadge}><Text style={s.protectedText}>● PROTECTED</Text></View>
          <Text style={s.greet}>Selamat Datang kembali,</Text>
          <Text style={s.uname}>{user ? user.name : 'Bro'}</Text>
          <Text style={s.tagline}>Identitas & data kamu terlindungi penuh oleh SecureGuard.</Text>
          <Text style={s.shieldBg}>🛡️</Text>
        </Animated.View>

        {/* Status */}
        <View style={s.statusCard}>
          <View style={s.statusLeft}>
            <View style={s.statusDotWrap}>
              <Animated.View style={[s.statusRing, { transform: [{ scale: pulseAnim }] }]} />
              <View style={s.statusCore} />
            </View>
            <View>
              <Text style={s.statusTitle}>Akun Aktif & Aman</Text>
              <Text style={s.statusEmail}>{user ? user.email : 'guardian@secureguard.io'}</Text>
            </View>
          </View>
          <View style={s.verChip}><Text style={s.verText}>✓ VERIFIED</Text></View>
        </View>

        {/* ══════════════════════════════════
            NEW SECURITY SCORE CARD
        ══════════════════════════════════ */}
        <Animated.View style={[s.scoreCard, { opacity: scoreAnim, transform: [{ scale: scoreScale }] }]}>
          {/* ambient glow */}
          <Animated.View style={[s.scoreGlow, { opacity: glowAnim }]} />

          {/* Header row */}
          <View style={s.scoreHead}>
            <View>
              <Text style={s.scoreSuperLabel}>● REAL-TIME ANALYSIS</Text>
              <Text style={s.scoreHeadTitle}>Security Score</Text>
            </View>
            <View style={s.trophyBox}>
              <Text style={s.trophyEmoji}>🏆</Text>
              <Text style={s.trophyLabel}>TOP TIER</Text>
            </View>
          </View>

          {/* Ring + mini metrics */}
          <View style={s.scoreBody}>
            <ScoreRing anim={scoreAnim} />
            <View style={s.metrics}>
              {[
                { label: 'Enkripsi', val: '100%', c: ACCENT },
                { label: 'Firewall', val: 'ON',   c: '#6C63FF' },
                { label: 'Ancaman', val: '0',     c: '#06D6A0' },
              ].map(m => (
                <View key={m.label} style={s.metric}>
                  <Text style={[s.metricVal, { color: m.c }]}>{m.val}</Text>
                  <Text style={s.metricLabel}>{m.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Progress bar */}
          <View style={s.barTrack}>
            <Animated.View style={[s.barFill, { width: barW }]}>
              <View style={s.barShine} />
            </Animated.View>
          </View>
          <View style={s.barFooter}>
            <Text style={s.barEdge}>0</Text>
            <Text style={s.barStatus}>🟢 Excellent Protection</Text>
            <Text style={s.barEdge}>100</Text>
          </View>
        </Animated.View>

        {/* ══════════════════════════════════
            NEW FEATURE CARDS (horizontal list)
        ══════════════════════════════════ */}
        <View style={s.secHead}>
          <View style={s.secTitleRow}>
            <View style={s.secAccent} />
            <Text style={s.secTitle}>Fitur Keamanan</Text>
          </View>
          <View style={s.secBadge}><Text style={s.secBadgeText}>4 AKTIF</Text></View>
        </View>

        {FEATURES.map((f, i) => <FeatureCard key={i} {...f} index={i} />)}

        {/* Activity Log */}
        <View style={s.logCard}>
          <Text style={s.logTitle}>LOG AKTIVITAS TERBARU</Text>
          {[
            { t: '09:41', e: 'Login berhasil terverifikasi' },
            { t: '09:38', e: 'Pemindaian ancaman selesai' },
            { t: '08:12', e: 'Enkripsi diperbarui otomatis' },
          ].map((l, i) => (
            <View key={i} style={s.logRow}>
              <Text style={s.logTime}>{l.t}</Text>
              <View style={s.logDot} />
              <Text style={s.logEvent}>{l.e}</Text>
              <Text style={s.logCheck}>✓</Text>
            </View>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity style={s.btnLogout} onPress={onLogout} activeOpacity={0.8}>
          <Text style={s.btnLogoutIcon}>🚪</Text>
          <Text style={s.btnLogoutText}>Keluar dari Akun</Text>
        </TouchableOpacity>

        <Text style={s.footer}>SecureGuard v2.0 • End-to-End Protected</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: BG },
  scroll:   { flex: 1, backgroundColor: BG },
  container:{ paddingBottom: 48 },

  // Top Bar
  topBar:   { flexDirection:'row', justifyContent:'space-between', alignItems:'center', paddingHorizontal:20, paddingTop:16, paddingBottom:8 },
  brand:    { fontSize:20, fontWeight:'900', color:ACCENT, letterSpacing:6, lineHeight:22 },
  brandSub: { fontSize:10, fontWeight:'700', color:MUTED,  letterSpacing:8, lineHeight:14 },
  liveChip: { flexDirection:'row', alignItems:'center', backgroundColor:'rgba(0,229,204,0.08)', borderRadius:20, paddingHorizontal:12, paddingVertical:6, borderWidth:1, borderColor:'rgba(0,229,204,0.2)' },
  liveDot:  { width:7, height:7, borderRadius:4, backgroundColor:ACCENT, marginRight:6 },
  liveText: { fontSize:11, fontWeight:'800', color:ACCENT, letterSpacing:2 },

  // Banner
  banner:   { margin:16, marginTop:10, backgroundColor:CARD, borderRadius:24, borderWidth:1, borderColor:BORDER, padding:26, overflow:'hidden', minHeight:180 },
  gridLines:{ position:'absolute', top:0, left:0, right:0, bottom:0, opacity:0.04 },
  gridLine: { position:'absolute', left:0, right:0, height:1, backgroundColor:ACCENT },
  protectedBadge: { alignSelf:'flex-start', backgroundColor:'rgba(0,229,204,0.12)', borderRadius:6, paddingHorizontal:10, paddingVertical:4, marginBottom:16, borderWidth:1, borderColor:'rgba(0,229,204,0.25)' },
  protectedText:  { fontSize:10, fontWeight:'800', color:ACCENT, letterSpacing:2 },
  greet:    { fontSize:14, color:MUTED, fontWeight:'500', marginBottom:4 },
  uname:    { fontSize:32, fontWeight:'900', color:TEXT, letterSpacing:-0.5, marginBottom:10 },
  tagline:  { fontSize:13, color:MUTED, lineHeight:19, maxWidth:'80%' },
  shieldBg: { position:'absolute', right:20, bottom:16, fontSize:80, opacity:0.2 },

  // Status
  statusCard:   { marginHorizontal:16, marginBottom:12, backgroundColor:CARD, borderRadius:16, borderWidth:1, borderColor:BORDER, padding:16, flexDirection:'row', alignItems:'center', justifyContent:'space-between' },
  statusLeft:   { flexDirection:'row', alignItems:'center', flex:1 },
  statusDotWrap:{ width:28, height:28, borderRadius:14, backgroundColor:ACCENT_GLOW, alignItems:'center', justifyContent:'center', marginRight:12 },
  statusRing:   { position:'absolute', width:16, height:16, borderRadius:8, backgroundColor:'rgba(0,229,204,0.2)' },
  statusCore:   { width:8, height:8, borderRadius:4, backgroundColor:ACCENT },
  statusTitle:  { fontSize:13, fontWeight:'700', color:TEXT },
  statusEmail:  { fontSize:11, color:MUTED, marginTop:2 },
  verChip:  { backgroundColor:'rgba(0,229,204,0.1)', borderRadius:8, paddingHorizontal:10, paddingVertical:5, borderWidth:1, borderColor:'rgba(0,229,204,0.2)' },
  verText:  { fontSize:10, fontWeight:'800', color:ACCENT, letterSpacing:1.5 },

  // ══ Score Card ══
  scoreCard: { marginHorizontal:16, marginBottom:14, backgroundColor:CARD, borderRadius:22, borderWidth:1, borderColor:BORDER, padding:20, overflow:'hidden' },
  scoreGlow: { position:'absolute', top:-50, right:-50, width:200, height:200, borderRadius:100, backgroundColor:ACCENT, opacity:0.05 },
  scoreHead: { flexDirection:'row', justifyContent:'space-between', alignItems:'flex-start', marginBottom:20 },
  scoreSuperLabel: { fontSize:9, fontWeight:'800', color:ACCENT, letterSpacing:2, marginBottom:5 },
  scoreHeadTitle:  { fontSize:19, fontWeight:'900', color:TEXT, letterSpacing:-0.3 },
  trophyBox:  { alignItems:'center', backgroundColor:'rgba(255,209,102,0.1)', borderRadius:12, borderWidth:1, borderColor:'rgba(255,209,102,0.25)', paddingHorizontal:12, paddingVertical:8 },
  trophyEmoji:{ fontSize:24 },
  trophyLabel:{ fontSize:8, fontWeight:'900', color:'#FFD166', letterSpacing:2, marginTop:2 },

  scoreBody: { flexDirection:'row', alignItems:'center', marginBottom:22 },
  metrics:   { flex:1, flexDirection:'row', justifyContent:'space-around', paddingLeft:16 },
  metric:    { alignItems:'center' },
  metricVal: { fontSize:19, fontWeight:'900', marginBottom:4 },
  metricLabel:{ fontSize:9, fontWeight:'700', color:MUTED, letterSpacing:1 },

  barTrack: { height:6, backgroundColor:BORDER, borderRadius:3, overflow:'hidden', marginBottom:8 },
  barFill:  { height:'100%', backgroundColor:ACCENT, borderRadius:3, overflow:'hidden' },
  barShine: { position:'absolute', top:0, left:0, right:0, height:'50%', backgroundColor:'#fff', opacity:0.18 },
  barFooter:{ flexDirection:'row', justifyContent:'space-between', alignItems:'center' },
  barEdge:  { fontSize:10, color:MUTED, fontWeight:'700' },
  barStatus:{ fontSize:12, color:TEXT, fontWeight:'700' },

  // ══ Feature Section ══
  secHead:     { flexDirection:'row', alignItems:'center', marginHorizontal:16, marginTop:4, marginBottom:12 },
  secTitleRow: { flex:1, flexDirection:'row', alignItems:'center' },
  secAccent:   { width:4, height:18, borderRadius:2, backgroundColor:ACCENT, marginRight:10 },
  secTitle:    { fontSize:15, fontWeight:'800', color:TEXT, letterSpacing:0.3 },
  secBadge:    { backgroundColor:BORDER, borderRadius:6, paddingHorizontal:9, paddingVertical:4 },
  secBadgeText:{ fontSize:10, fontWeight:'700', color:MUTED, letterSpacing:1 },

  // Log
  logCard:  { marginHorizontal:16, marginTop:6, marginBottom:12, backgroundColor:CARD, borderRadius:18, borderWidth:1, borderColor:BORDER, padding:18 },
  logTitle: { fontSize:10, fontWeight:'800', color:MUTED, letterSpacing:2, marginBottom:14 },
  logRow:   { flexDirection:'row', alignItems:'center', marginBottom:12 },
  logTime:  { fontSize:11, fontWeight:'700', color:ACCENT, width:38 },
  logDot:   { width:5, height:5, borderRadius:3, backgroundColor:BORDER, marginHorizontal:10 },
  logEvent: { fontSize:12, color:TEXT, flex:1, fontWeight:'500' },
  logCheck: { fontSize:13, color:ACCENT, fontWeight:'800', marginLeft:8 },

  // Logout
  btnLogout:    { marginHorizontal:16, marginTop:4, borderRadius:16, paddingVertical:16, flexDirection:'row', alignItems:'center', justifyContent:'center', borderWidth:1, borderColor:'rgba(255,92,92,0.25)', backgroundColor:'rgba(255,92,92,0.06)', gap:10 },
  btnLogoutIcon:{ fontSize:16 },
  btnLogoutText:{ fontSize:14, fontWeight:'700', color:ERROR, letterSpacing:0.5 },

  footer: { textAlign:'center', fontSize:11, color:MUTED, marginTop:24, letterSpacing:0.5, opacity:0.6 },
});