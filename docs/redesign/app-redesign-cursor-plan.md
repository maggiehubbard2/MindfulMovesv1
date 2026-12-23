# Mindful Moves app redesign: Cursor plan

Visual redesign of Dashboard, Habits, Calendar and Settings, plus the tab bar, and a wording change from "Pro" to "Premium". No features change.

How to use this file:

1. From `dev`, create a branch: `git checkout dev && git checkout -b ui-redesign`
2. The design screens are in `docs/redesign/screens/`. Attach the matching ones to each prompt.
3. Run one prompt at a time, in a new Cursor chat, with this file attached (`@app-redesign-cursor-plan.md`).
4. After each prompt, run that step's checks on a device or simulator, then commit. Do not start the next step on top of a broken one.

---

## Part 1. Rules for every step

These apply to every prompt below.

**Do not edit** (Step 7 may change the exact wording it lists, and nothing else, in these files):

- `context/*`, with one exception: the new color values in `ThemeContext.tsx` in Step 1
- `config/*`, `hooks/*`, `utils/*`, `supabase/*`, `ios/*`, `android/*`, `app.json`, any `.sql` file, `.env`
- `app/_layout.tsx`, with one exception: loading fonts in Step 1. Do not touch the splash screen, auth or redirect logic
- The load screen, `splash.gif` and the app icon

**Do not do:**

- Do not remove, rename or re-implement any handler, hook call, prop, modal, alert, route, permission check or paywall check. Move the JSX and restyle it. Keep the call the same.
- Do not change when anything is shown or hidden, unless the step says so.
- Do not replace libraries. The only new packages are the two font packages in Step 1.
- Do not hardcode an accent color. Everything pink in the design is `colors.primary`, because each user picks their own accent.
- Do not change the value of `colors.secondary`. Login, onboarding and other screens use it. The four redesigned screens stop using it for text and use `colors.textMuted` instead.

**After every step, run:**

- `npx tsc --noEmit`. There are 13 existing errors (`habits.tsx` 1, `AddTask.tsx` 2, `EmojiPicker.tsx` 1, `calendarUtils.ts` 1, `delete-account/index.ts` 8). Do not add any.
- `npm run lint`
- `node --experimental-strip-types --test utils/*.test.ts config/*.test.ts`. All 29 tests pass today and must keep passing.

---

## Part 2. Design values

### Colors

| Token | Dark | Light | Used for |
|---|---|---|---|
| `background` (exists) | `#000000` | `#FFFFFF` | Screen |
| `card` (exists) | `#1C1C1E` | `#F2F2F7` | Cards and rows |
| `text` (exists) | `#FFFFFF` | `#000000` | Main text |
| `border` (exists) | `#38383A` | `#C6C6C8` | Leave as is for other screens |
| `textMuted` (new) | `#A0A0A8` | `#5F5F67` | Descriptions, dates, labels |
| `hairline` (new) | `#2C2C30` | `#DCDCE1` | Dividers, empty tracks and rings |
| `control` (new) | `#6C6C74` | `#85858D` | Empty check circles, switches that are off |
| `danger` (new) | `#FF7A70` | `#C0271D` | Delete account text |
| `onAccent` (new) | calculated | calculated | Text and icons on top of `primary` |

`onAccent` is `#0B0B0B` when the accent's relative luminance is above 0.179, otherwise `#FFFFFF`. It has to be calculated because Premium users can choose any color. White on a pale yellow accent would be unreadable.

### Fonts

| Use | Font | Size | Line height |
|---|---|---|---|
| Screen titles | Noto Serif Display 600 italic | 32 | 40 |
| Calendar stats | Noto Serif Display 600 italic | 28 | 36 |
| Section heading ("Today's habits") | DM Sans 700 | 18 | 24 |
| Month name | DM Sans 600 | 17 | 23 |
| Habit name, row label | DM Sans 600 (habits), 500 (settings) | 16 | 22 |
| Description | DM Sans 400 | 14 | 19 |
| Date line, counter, row value | DM Sans 400 | 15 | 20 |
| Settings group label | DM Sans 600 | 14 | 19 |
| Weekday letters, stat labels, legend | DM Sans 400 | 13 | 18 |
| Tab labels | DM Sans 500 | 12 | 16 |

Set weight through the font family name, not `fontWeight`. Using both can make iOS fall back to the system font.

### Shape and spacing

- Screen side padding: 16 for cards, 22 for text that sits outside a card
- Corner radius: week card 22, settings card 20, habit row 18, pill 99
- Habit row: at least 64 tall, 16 side padding, 14 between circle and text, 8 between rows
- Settings row: at least 56 tall, 16 side padding
- Check circle: 26 wide, 2 border. Tap targets: at least 44 by 44
- No shadows on cards or rows
- iPad: center content with a max width of 640

---

## Part 3. Features that must survive

Keep this list open while testing. Several of these are easy to miss because they don't show in a screenshot.

**Dashboard**

- Greeting changes by time of day, with first name or "there"
- Admin tag, only for admins and never in demo mode
- Profile button opens Settings
- Pull to refresh, and refresh when the tab regains focus
- Welcome back card, and the "Turn on" reminders card when reminders are off
- Previous and next week. Next is disabled on the current week. Tapping the week range returns to this week
- Tapping a day selects it. The Today button selects today and moves the week back
- Heading changes with the day: "Today's habits", "Monday habits"
- Unchecked habits first. A checked habit waits 1.4 seconds, then slides down
- Haptics, check animation and strike-through animation
- Locked days can't be toggled and look dimmed
- Streak shows only when it is 2 days or more
- Adding a habit from the dashboard, with the free plan limit check
- Empty state and loading skeleton
- Confetti when everything is done today, then the share streak screen

**Habits**

- Title uses the first name, or "Your habits"
- Add button with the free plan limit check
- Previous and next day, with no future dates
- Tapping the date opens the date picker: three days for users, a full picker for admins
- "View only" label, locked-day banner and admin banner
- Long press a row to reorder. **Swipe left to delete.** This is the only way to delete a habit
- Pencil opens Edit habit. The edit and drag icons hide on locked days
- Empty state

**Calendar**

- Previous and next month, all four stats
- Tapping a day opens Habits on that date
- Days outside the month are muted and can't be tapped

**Settings**

- Dark mode, four free accents, and the custom accent with its lock, paywall and color picker
- Reminders with permission handling and all existing alerts
- Subscription row with live status, and its modal: upgrade, manage, restore
- Opening Settings with `openSubscription=1` still opens that modal
- Profile row opens Edit profile
- Log out and Delete account, each with its confirmation
- Version number, and the Screenshots section in demo mode

---

## Part 4. The prompts

### Step 1. Theme and fonts

```text
Read @app-redesign-cursor-plan.md, Parts 1 and 2. Follow the rules in Part 1.

Set up the design foundation. No screen should look different when you finish.

1. Install the fonts:
   npx expo install @expo-google-fonts/dm-sans @expo-google-fonts/noto-serif-display

2. Create constants/typography.ts. Import each weight from its own subpath so
   unused weights are not bundled, for example
   "@expo-google-fonts/dm-sans/400Regular". Export:
   - a font map with DMSans 400, 500, 600, 700, NotoSerifDisplay 600 italic
   - a `type` object with the text styles from the Fonts table in Part 2
     (fontFamily, fontSize, lineHeight; no fontWeight)

3. In app/_layout.tsx, load the font map with useFonts from expo-font inside
   RootLayout. Do NOT block rendering on it, do NOT return null while loading,
   and do NOT add it to the splash or authReady conditions. The 5 second load
   screen already covers font loading, and this app has a history of cold start
   bugs. If a font fails to load, the app must still open. Change nothing else
   in this file.

4. In context/ThemeContext.tsx, add textMuted, hairline, control and danger to
   lightColors and darkColors, and to the ThemeContextType colors. Add onAccent
   to the final colors object, calculated from the resolved primary color using
   the rule in Part 2. Do not change any existing color value, any state, or any
   accent loading and saving logic.

Then run the checks in Part 1 and list every file you changed.
```

**Check:** the app opens from a force quit, signed in and signed out. All screens look the same as before. Each accent still saves and comes back after a restart.

### Step 2. Shared pieces and the tab bar

```text
Read @app-redesign-cursor-plan.md, Parts 1 and 2. Follow the rules in Part 1.

1. Create these presentational components in components/ui/. They take props and
   hold no app state:
   - ScreenTitle: serif italic title
   - CheckCircle: 26px circle. Empty: 2px colors.control border. Done: filled
     colors.primary with a colors.onAccent checkmark
   - HabitProgress: a label on the left, "{done} of {total}" on the right, and a
     6px rounded bar below. Track colors.hairline, fill colors.primary. Handle a
     total of 0 without dividing by zero. Give it an accessibilityLabel such as
     "4 of 11 habits done"
   - SettingsCard: colors.card, radius 20, 1px colors.hairline between rows
   - SettingsRow: 56px minimum height, label left, value or control right,
     optional chevron, optional onPress

2. Restyle the tab bar in app/(tabs)/_layout.tsx:
   - Background colors.background, 1px top border colors.hairline, in both modes
   - Active icon colors.primary. Active label colors.text
   - Inactive icon and label colors.textMuted
   - Base all of this on isDarkMode from useTheme. Today the bar mixes the app's
     theme with the phone's theme, so when they differ the icons can disappear.
     Remove the useColorScheme and isSystemDarkMode logic here, and stop using
     TabBarBackground, whose blur also follows the phone's theme
   - Keep HapticTab, all four tabs, their names, titles, icons and order, and the
     auth and onboarding redirects

Do not use the new components in any screen yet. Run the checks in Part 1.
```

**Check:** all four combinations of phone light or dark with app light or dark. Icons and labels are readable in every one.

### Step 3. Dashboard

```text
Read @app-redesign-cursor-plan.md in full. Attached: the Dashboard design in dark
and light. Follow the rules in Part 1.

Restyle app/(tabs)/dashboard.tsx, components/WeeklyCalendar.tsx,
components/DailyHabitList.tsx and components/DashboardSkeleton.tsx to match.

Header
- Serif title "{greeting}, {firstName}", shrinking to fit one line for long names
- Date below in textMuted. Admin tag becomes a small outlined pill beside the
  date, with the same condition as today
- Profile button: 44px circle, colors.card, person outline in colors.text

Week card
- One card, radius 22, no shadow. Arrows in textMuted, dimmed when disabled
- Week range and an outlined "Today" pill side by side in the middle. The pill
  calls goToToday from useHabits. Remove the old Today button from
  DailyHabitList. Tapping the range keeps its current behavior
- Single-letter weekdays, with the full date as accessibilityLabel
- Selected day: filled colors.primary, number in colors.onAccent. Today, when not
  selected: number in colors.primary, bold. No outlines on other days

Progress and list
- Heading and count use HabitProgress. Keep the dynamic heading. Count from the
  same getHabitsForDate(selectedDate) result the list uses
- Remove the category icon and getHabitIcon. Put CheckCircle INSIDE the card on
  the left. The whole row stays tappable
- Keep every reanimated animation, the LinearTransition, the 1.4 second delay,
  the haptics, the sorting and calculateStreak exactly as they are
- Done rows: name and strike line in textMuted, no extra opacity. Locked days:
  whole row at 0.5 opacity
- Streak: "{n} days" in textMuted on the right, no emoji, still only when above 1

Add button
- Remove the floating button. As the last item under the list, and under the
  empty state, add a quiet full-width "+ Add habit" row that runs the same
  ensureCanAddHabit then router.push('/addhabit') code

Do not redesign WelcomeBackCard, ReminderCard or ShareStreakScreen. In the first
two, only change text or icons that sit on colors.primary to colors.onAccent.
Update the skeleton to match the new layout.

Run the checks in Part 1, then go through the Dashboard list in Part 3 and say
where in the code each item still lives.
```

**Check:** the whole Dashboard list in Part 3. Check off the last habit of the day and confirm the confetti and share screen still appear.

### Step 4. Habits

```text
Read @app-redesign-cursor-plan.md in full. Attached: the Habits design in dark and
light. Follow the rules in Part 1.

Restyle app/(tabs)/habits.tsx and components/HabitList.tsx to match.

- Serif title, no header card. One 44px round add button at the top right, filled
  colors.primary with a colors.onAccent plus. Remove the floating add button. The
  top one runs the same ensureCanAddHabit code
- Date selector becomes one rounded card, radius 18. Keep the date tap, the
  "View only" text and the disabled states
- HabitProgress below it, labeled "Done", counted from displayHabits
- Row order, left to right: CheckCircle, name and description, pencil, drag icon.
  Pencil and drag icon in textMuted
- Only the check circle toggles a habit here, as today. Give it a 44px target
- KEEP: long press on the row to drag, swipe left to delete with the red trash
  action, ScaleDecorator, the reorder refs and the timeout, and the plain list
  used on locked days. Do not touch the reorder state logic
- Match the delete action's height and corner radius to the new row
- Keep both banners and the date picker modal for users and admins. Restyle with
  the new tokens, and use colors.onAccent on accent fills
- Remove <StatusBar style="auto" /> from HabitList. The screen already sets the
  status bar, and "auto" follows the phone's theme instead of the app's

Run the checks in Part 1, then confirm each Habits item in Part 3.
```

**Check:** reorder three habits, restart, and confirm the order held. Swipe to delete a test habit. Look at a day more than 2 days ago as a regular user.

### Step 5. Calendar

```text
Read @app-redesign-cursor-plan.md in full. Attached: the Calendar design in dark
and light. Follow the rules in Part 1.

Restyle app/(tabs)/streak.tsx, components/MonthCalendar.tsx and
components/ProgressCircle.tsx to match. Do not change utils/calendarUtils.ts or
utils/habitCalendarUtils.ts.

- Serif title "Your progress", subtitle in textMuted
- The four stats in one row, numbers in the serif style in colors.text, labels in
  textMuted. Then a hairline divider, then the month name with its arrows
- Remove the cell borders. Each day is a circle with the date INSIDE it, about
  44px, sized from the cell width so it fits small phones and iPad
- Ring track colors.hairline. Progress ring colors.text. Remove the red, yellow
  and green colors
- 100% days: a solid colors.text circle with the number in colors.background
- Today: ring and number emphasis in colors.primary. If today reaches 100%, fill
  it with colors.primary and use colors.onAccent for the number
- Future days and days outside the month: number only, in textMuted, no ring.
  Future days stay tappable, as they are now
- Days in the past with nothing done: empty track ring
- Legend: one row with no card or heading: None, Some, All done, Today. Use the
  same ring component so it always matches the grid
- ProgressCircle takes its colors as props. Remove its built-in color thresholds
- Accessibility label per day, for example "December 14, 64 percent done"

Run the checks in Part 1, then confirm each Calendar item in Part 3.
```

**Check:** last month, next month, a month that starts on Sunday, and a small phone. Tap a past day and confirm Habits opens on that date.

### Step 6. Settings

```text
Read @app-redesign-cursor-plan.md in full. Attached: the Settings design, top and
scrolled down, in dark and light. Follow the rules in Part 1.

Restyle the main list in app/(tabs)/settings.tsx and
components/ReminderSettings.tsx to match, using SettingsCard and SettingsRow.
Remove the row icons. Add enough bottom padding to clear the tab bar.

Display
- Dark mode and Accent in one card. No descriptions
- Keep the swatch sizing code, onLayout, the locks, handleSelectAccentOption and
  the custom gradient swatch. Selected swatch: a ring in its own color
- The pink swatch currently shows #ff60ce but applies #ff2dbe. Show #ff2dbe

Reminders
- One card, two rows:
  1. "Daily reminders" with its switch (toggleDaily)
  2. "Custom reminder time" with the time in a small pill, then its switch
     (toggleCustom). Tapping the pill calls openPicker
- Remove the summary text and the list of morning, afternoon and evening times
- Row 2 shows only while remindersEnabled is on. The pill shows only while
  customReminderEnabled is on. These are today's conditions
- Keep every alert, the permission handling, the ready and user checks, and both
  the iOS and Android time pickers. The "Daily reminders on" alert is now where
  people learn the three times, so it must stay

Account
- Subscription with subscriptionStatusLabel, and the profile row with name and
  email, in one card. Allow long emails to truncate
- Log out and Delete account as two left-aligned text rows in their own card.
  Delete account in colors.danger. Both still open their confirmation modals

About
- Version in a card. Keep the demo-only Screenshots section

Modals
- Keep all of their logic, including pendingSubscriptionAction,
  queueSubscriptionAction and onDismiss. Restyle only with the new fonts and
  tokens. On the "Use Color" button, pick black or white text with the same rule
  as onAccent, based on the color being chosen
- Switches: on colors.primary, off colors.control

Run the checks in Part 1, then confirm each Settings item in Part 3.
```

**Check:** as a free user, tap the custom accent and confirm the paywall opens. Turn reminders off and on, and change the custom time. Open the subscription modal and try restore. Open the delete account confirmation, then cancel.

### Step 7. "Pro" becomes "Premium"

```text
Read @app-redesign-cursor-plan.md, Part 1. Follow its rules.

The website and App Store say "Premium", but the app says "Pro". Change ONLY the
words users see, in these four files:

- app/(tabs)/settings.tsx: 'Mindful Moves Pro' and 'Upgrade to Pro'
- config/subscription.ts: HABIT_LIMIT_MESSAGE
- hooks/useProAccentEnforcement.ts: the two lines in the custom accent alert
- context/SubscriptionContext.tsx: the alerts 'Mindful Moves Pro',
  'Pro benefits ended', 'Could not unlock Pro' and 'Restored', with their messages

Do NOT change ENTITLEMENT_ID or the text 'Mindful Moves App Pro' anywhere,
including the tests. It must match RevenueCat exactly, or purchases stop
unlocking. Do NOT rename isPro, hasProAccess, hasProAccessNow, PRODUCT_IDS, any
other variable, function or file name, or any database column. Leave code
comments and console logs alone.

Use "Premium" on its own or "Mindful Moves Premium" to match each sentence.

Run the checks in Part 1. Then show me every changed line, and search the app for
any "Pro" a user could still see.
```

**Check:** `config/revenuecat.ts` does not appear in the diff. Status shows "Mindful Moves Premium" after a sandbox purchase, and Restore purchases still works. In the RevenueCat dashboard, check whether the paywall text says "Pro" and update the wording there. Do not rename the entitlement.

### Step 8. Final review

```text
Read @app-redesign-cursor-plan.md in full. Review the full diff of this branch
against dev. Do not change code yet.

Report:
1. Any item in Part 3 that no longer works or that you can't find
2. Any file changed that Part 1 says not to edit
3. Any handler, hook call, alert, modal or condition that was removed or changed
4. Any hardcoded accent color, or white text or icons on colors.primary
5. Any unused styles, imports or components left by the redesign
6. Any text under 13px (except tab labels) or tap target under 44px on the four screens

List each with file and line. Then wait for me.
```

**Check before release, on a real iPhone and an iPad:** force quit and reopen, new account sign up, free plan at 3 habits, a sandbox purchase and restore, a reminder arriving, larger text size in iPhone settings, and both modes with all four accents plus a pale custom color.

---

## Part 5. Not in this redesign

Login, onboarding, add habit, edit habit, edit profile and the share streak card keep their current look. They will feel older next to the new screens, so they are the natural second round. Finish and ship this one first.
