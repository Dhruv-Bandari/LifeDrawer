import { colors } from '../colors';
import { Urgency } from '../utils/dates';
import { SlotState } from '../utils/packs';

export const urgencyStyle: Record<Urgency, { fg: string; bg: string }> = {
  expired: { fg: colors.danger, bg: colors.dangerBg },
  soon: { fg: colors.warn, bg: colors.warnBg },
  upcoming: { fg: colors.info, bg: colors.infoBg },
  later: { fg: colors.ok, bg: colors.okBg },
};

export const slotStyle: Record<
  SlotState,
  { fg: string; bg: string; glyph: string; label: string }
> = {
  ready: { fg: colors.ok, bg: colors.okBg, glyph: '✓', label: 'Ready' },
  expiring: { fg: colors.warn, bg: colors.warnBg, glyph: '!', label: 'Expiring soon' },
  expired: { fg: colors.danger, bg: colors.dangerBg, glyph: '✕', label: 'Expired' },
  missing: { fg: colors.muted, bg: colors.infoBg, glyph: '○', label: 'Missing' },
};
