import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_600SemiBold } from '@expo-google-fonts/dm-sans/600SemiBold';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { NotoSerifDisplay_600SemiBold_Italic } from '@expo-google-fonts/noto-serif-display/600SemiBold_Italic';

export const fonts = {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
  NotoSerifDisplay_600SemiBold_Italic,
};

export const type = {
  screenTitle: {
    fontFamily: 'NotoSerifDisplay_600SemiBold_Italic',
    fontSize: 32,
    lineHeight: 40,
  },
  calendarStat: {
    fontFamily: 'NotoSerifDisplay_600SemiBold_Italic',
    fontSize: 28,
    lineHeight: 36,
  },
  sectionHeading: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 18,
    lineHeight: 24,
  },
  monthName: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 17,
    lineHeight: 23,
  },
  habitName: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 16,
    lineHeight: 22,
  },
  rowLabel: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 16,
    lineHeight: 22,
  },
  description: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    lineHeight: 19,
  },
  dateLine: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    lineHeight: 20,
  },
  settingsGroupLabel: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 14,
    lineHeight: 19,
  },
  caption: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    lineHeight: 18,
  },
  tabLabel: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 12,
    lineHeight: 16,
  },
} as const;
