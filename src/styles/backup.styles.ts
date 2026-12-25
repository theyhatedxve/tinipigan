import { StyleSheet } from 'react-native';

export const backupStyles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 18, paddingVertical: 10,
  },
  backBtn: {
    width: 42, height: 42, borderRadius: 21, borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { flex: 1, fontWeight: '800', letterSpacing: -0.3 },
  encPill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999,
  },
  encText: { fontWeight: '800', letterSpacing: 0.2 },
  scroll: { paddingHorizontal: 18, paddingTop: 6, paddingBottom: 40, gap: 16 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 14 },
  bannerText: { flex: 1, fontWeight: '600' },
  tabTrack: { flexDirection: 'row', padding: 4, borderRadius: 16, gap: 4 },
  tabBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 7, minHeight: 42, borderRadius: 12,
  },
  tabLabel: { fontWeight: '700' },
  card: {
    borderRadius: 22, borderWidth: StyleSheet.hairlineWidth, padding: 16, gap: 14,
  },
  cardIntro: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconTile: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  iconTileSm: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontWeight: '800', letterSpacing: -0.2 },
  cardSub: { fontWeight: '500' },
  field: { gap: 6 },
  label: { fontWeight: '700', paddingHorizontal: 2 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center', borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 14, minHeight: 48, gap: 8,
  },
  input: { flex: 1, fontWeight: '600', paddingVertical: 10 },
  primaryBtn: {
    minHeight: 50, borderRadius: 15, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 2,
  },
  primaryText: { color: '#FFFFFF', fontWeight: '800' },
  secText: { fontWeight: '700' },
  readyBox: { borderRadius: 16, padding: 14, gap: 10 },
  readyTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  readyTitle: { fontWeight: '800' },
  row: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    flex: 1, minHeight: 42, borderRadius: 12, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 6,
  },
  dropzone: {
    borderRadius: 18, borderWidth: 1.5, borderStyle: 'dashed',
    paddingVertical: 20, paddingHorizontal: 16, alignItems: 'center', gap: 6,
  },
  dropTitle: { fontWeight: '700' },
  pasteToggle: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 2,
  },
  pasteText: { fontWeight: '700' },
  pasteInput: {
    borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, padding: 12,
    minHeight: 96, textAlignVertical: 'top', fontWeight: '500',
  },
  statChip: { flex: 1, borderRadius: 12, paddingVertical: 8, alignItems: 'center', gap: 1 },
  statNum: { fontWeight: '800', fontVariant: ['tabular-nums'] },
  historySection: { gap: 10, marginTop: 2 },
  historyHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  historyHeading: { fontWeight: '800', letterSpacing: -0.2 },
  historyCard: {
    borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden',
  },
  emptyRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  historyRow: {
    flexDirection: 'row', alignItems: 'center', gap: 11,
    paddingHorizontal: 14, paddingVertical: 12,
  },
  historyTitle: { fontWeight: '700' },
  statusPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  statusText: { fontWeight: '700', textTransform: 'capitalize' },
  pressed: { opacity: 0.74 },
});
