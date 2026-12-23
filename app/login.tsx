import Quote from '@/components/Quote';
import { type } from '@/constants/typography';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { getRandomQuote } from '@/utils/quoteUtils';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { StatusBar } from 'expo-status-bar';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

const LOGO_PATH =
  'M1243 932C1197 929 1164 920 1137 902C1105 881 1083 847 1075 804C1071 784 1070 771 1070 742C1071 685 1076 664 1124 462C1153 339 1155 330 1162 295C1174 234 1177 210 1177 172C1177 124 1173 103 1158 83C1149 71 1136 65 1116 64C1093 63 1071 70 1050 83C1022 102 990 139 966 180C934 232 910 287 896 339C894 344 855 514 834 608C810 715 790 825 782 901L781 918L652 918L524 918L524 913C525 911 525 904 526 898C531 854 541 797 562 700C575 639 580 615 610 486C644 339 646 330 653 288C667 207 670 164 664 131C657 92 644 76 617 70C606 68 587 69 576 72C556 77 540 87 518 105C470 147 424 224 395 314C387 338 384 349 364 434C355 472 327 596 301 709C274 822 253 915 252 916C252 918 245 918 127 918L2 918L2 916C9 889 158 174 162 153C168 118 169 106 168 93C165 63 153 51 119 44C110 42 104 42 80 41L50 40L51 34C51 30 51 27 52 26C52 24 62 24 246 24L439 24L439 27C437 35 406 228 406 229C406 230 407 230 408 230C410 230 412 228 419 214C461 134 507 79 556 48C589 27 623 14 660 7C683 3 701 2 728 2C778 3 812 12 842 32C872 51 898 95 907 140C911 159 912 169 913 204C913 230 914 237 915 237C915 237 920 228 926 218C964 144 1002 94 1046 58C1083 29 1126 11 1181 4C1199 2 1239 1 1257 3C1276 5 1293 7 1306 11C1347 22 1372 40 1394 74C1425 121 1431 179 1417 274C1409 326 1406 341 1367 515C1332 670 1326 698 1322 732C1311 817 1324 863 1362 876C1370 879 1391 880 1403 878C1419 875 1437 868 1452 858C1464 851 1497 825 1514 811C1516 809 1518 807 1518 807C1519 807 1521 810 1524 813L1528 819L1519 828C1489 857 1448 885 1410 904C1376 920 1338 929 1292 932C1279 933 1254 933 1243 932Z';

function MindfulMovesLogo({ color }: { color: string }) {
  return (
    <Svg
      width={84}
      height={51}
      viewBox="0 0 1530 935"
      accessibilityLabel="Mindful Moves"
      accessible
    >
      <Path d={LOGO_PATH} fill={color} fillRule="evenodd" />
    </Svg>
  );
}

export default function LoginScreen() {
  const { colors, isDarkMode } = useTheme();
  const { signIn, signUp, resetPassword, authReady } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showEmailExistsModal, setShowEmailExistsModal] = useState(false);
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({
    email: '',
    password: '',
    firstName: '',
    dateOfBirth: ''
  });
  const loadingQuote = useMemo(() => getRandomQuote(), []);

  const validateFields = () => {
    const newErrors = {
      email: '',
      password: '',
      firstName: '',
      dateOfBirth: ''
    };
    let isValid = true;

    // Email validation
    if (!email.trim()) {
      newErrors.email = 'Email is required';
      isValid = false;
    } else if (!email.includes('@') || !email.includes('.')) {
      newErrors.email = 'Please enter a valid email address';
      isValid = false;
    }

    // Password validation
    if (!password.trim()) {
      newErrors.password = 'Password is required';
      isValid = false;
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
      isValid = false;
    }

    // Sign up specific validations
    if (isSignUp) {
      if (!firstName.trim()) {
        newErrors.firstName = 'First name is required';
        isValid = false;
      } else if (firstName.trim().length < 2) {
        newErrors.firstName = 'First name must be at least 2 characters';
        isValid = false;
      }

      // Date of birth validation
      if (dateOfBirth) {
        // Check if date is in the future
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const selectedDate = new Date(dateOfBirth);
        selectedDate.setHours(0, 0, 0, 0);
        
        if (selectedDate > today) {
          newErrors.dateOfBirth = 'Date of birth cannot be in the future';
          isValid = false;
        }
      }
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleForgotPassword = async () => {
    const emailToReset = resetEmail || email;
    
    if (!emailToReset.trim()) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    if (!emailToReset.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    try {
      await resetPassword(emailToReset);
      setShowForgotPasswordModal(false);
      Alert.alert(
        'Email Sent!',
        'A password reset link has been sent to your email. Please check your inbox.',
        [{ text: 'OK' }]
      );
    } catch (error: any) {
      let errorMessage = 'Failed to send reset email';
      if (error?.message?.includes('not found') || error?.message?.includes('No account')) {
        errorMessage = 'No account found with this email';
      } else if (error?.message?.includes('Invalid email') || error?.message?.includes('invalid email')) {
        errorMessage = 'Invalid email address';
      } else if (error?.message) {
        errorMessage = error.message;
      }
      Alert.alert('Error', errorMessage);
    }
  };

  const handleAuth = async () => {
    // Validate all fields
    if (!validateFields()) {
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {       
        const signedIn = await signUp(email, password, firstName, dateOfBirth || undefined);
        if (!signedIn) {
          Alert.alert('Account created', 'Check your email to confirm your account, then sign in.');
          setIsSignUp(false);
          setLoading(false);
        }
      } else {
        await signIn(email, password);
      }
      // Root navigation waits until onboarding state is resolved, then routes
      // new accounts to onboarding and everyone else to the dashboard.
    } catch (error: any) {
      // Handle specific Supabase errors
      let errorMessage = 'Authentication failed';
      if (error?.message?.includes('already registered') || error?.message?.includes('User already registered')) {
        setShowEmailExistsModal(true);
        setLoading(false); // Ensure loading is cleared on early return
        return; // Exit early since we handled this specific error
      } else if (error?.message?.includes('Invalid email') || error?.message?.includes('invalid email')) {
        errorMessage = 'Invalid email address';
      } else if (error?.message?.includes('Password')) {
        errorMessage = error.message;
      } else if (error?.message?.includes('Email not confirmed') || error?.message?.includes('email_not_confirmed') || error?.code === 'email_not_confirmed') {
        errorMessage = 'Please check your email and click the confirmation link before signing in.';
      } else if (error?.message?.includes('Invalid login credentials') || error?.code === 'invalid_credentials') {
        errorMessage = 'Incorrect email or password. Please check your credentials and try again.';
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      Alert.alert('Error', errorMessage);
      setLoading(false);
    }
  };

  // Never show login form until auth hydration is complete (prevents flash of Login on cold start).
  if (!authReady) {
    return (
      <SafeAreaView style={[styles.loadingContainer, { backgroundColor: colors.background }]} edges={['top']}>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
        <View style={styles.loadingContent}>
          <Quote text={loadingQuote.text} author={loadingQuote.author} />
          <View style={styles.loadingIndicator}>
            <ActivityIndicator size="large" color={colors.text} />
            <Text style={[type.rowLabel, { color: colors.textMuted }]}>
              Getting things ready...
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      <KeyboardAvoidingView 
        style={styles.keyboardView} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.keyboardView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets
        >
        <View style={styles.content}>
          <View style={styles.header}>
            <MindfulMovesLogo color={colors.text} />
            <Text
              style={[styles.headline, { color: colors.text }]}
              numberOfLines={2}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              {'Ready to\nlock in?'}
            </Text>
          </View>

          <View style={styles.form}>
            <View style={[styles.formCard, { backgroundColor: colors.card }]}>
            {isSignUp && (
              <>
                <View style={styles.field}>
                    <Text style={[type.caption, { color: colors.textMuted }]}>First name</Text>
                    <TextInput
                      style={[styles.input, { color: colors.text }]}
                      placeholder="First Name"
                      placeholderTextColor={colors.textMuted}
                      value={firstName}
                      onChangeText={(text) => {
                        setFirstName(text);
                        if (errors.firstName) setErrors({...errors, firstName: ''});
                      }}
                      autoCapitalize="words"
                      autoCorrect={false}
                      cursorColor={colors.text}
                      selectionColor={colors.text}
                    />
                  {errors.firstName ? (
                    <Text style={[styles.errorText, { color: colors.danger }]}>{errors.firstName}</Text>
                  ) : null}
                </View>
                <View style={[styles.divider, { backgroundColor: colors.hairline }]} />

                <View style={styles.field}>
                    <Text style={[type.caption, { color: colors.textMuted }]}>Date of birth</Text>
                    <TouchableOpacity
                      style={styles.dateField}
                      onPress={() => setShowDatePicker(true)}
                      activeOpacity={0.7}
                    >
                      <Text style={[
                        styles.input,
                        { 
                          color: dateOfBirth ? colors.text : colors.textMuted,
                        }
                      ]}>
                        {dateOfBirth 
                          ? dateOfBirth.toLocaleDateString('en-US', { 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })
                          : 'Date of Birth'}
                      </Text>
                    </TouchableOpacity>
                  {errors.dateOfBirth ? (
                    <Text style={[styles.errorText, { color: colors.danger }]}>{errors.dateOfBirth}</Text>
                  ) : null}
                
                {showDatePicker && (
                  Platform.OS === 'ios' ? (
                    <Modal
                      visible={showDatePicker}
                      transparent={true}
                      animationType="slide"
                      onRequestClose={() => setShowDatePicker(false)}
                    >
                      <View style={styles.datePickerModalOverlay}>
                        <View style={[styles.datePickerModalContent, { backgroundColor: colors.card }]}>
                          <View style={[styles.datePickerHeader, { borderBottomColor: colors.hairline }]}>
                            <TouchableOpacity
                              onPress={() => {
                                setShowDatePicker(false);
                                if (errors.dateOfBirth) {
                                  setErrors({...errors, dateOfBirth: ''});
                                }
                              }}
                              style={styles.datePickerCloseButton}
                            >
                              <Text style={[styles.datePickerCloseButtonText, { color: colors.text }]}>Done</Text>
                            </TouchableOpacity>
                          </View>
                          <DateTimePicker
                            value={dateOfBirth || new Date(2000, 0, 1)}
                            mode="date"
                            display="spinner"
                            maximumDate={new Date()}
                            onChange={(event, selectedDate) => {
                              if (event.type === 'set' && selectedDate) {
                                setDateOfBirth(selectedDate);
                                if (errors.dateOfBirth) {
                                  setErrors({...errors, dateOfBirth: ''});
                                }
                              }
                            }}
                            textColor={colors.text}
                          />
                        </View>
                      </View>
                    </Modal>
                  ) : (
                    <DateTimePicker
                      value={dateOfBirth || new Date(2000, 0, 1)}
                      mode="date"
                      display="default"
                      maximumDate={new Date()}
                      onChange={(event, selectedDate) => {
                        setShowDatePicker(false);
                        if (event.type === 'set' && selectedDate) {
                          setDateOfBirth(selectedDate);
                          if (errors.dateOfBirth) {
                            setErrors({...errors, dateOfBirth: ''});
                          }
                        }
                      }}
                    />
                  )
                )}
                </View>
                <View style={[styles.divider, { backgroundColor: colors.hairline }]} />
              </>
            )}

              <View>
              <View style={styles.authField}>
                <TextInput
                  style={[styles.authInput, { color: colors.text }]}
                  placeholder="Email"
                  placeholderTextColor={colors.textMuted}
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    if (errors.email) setErrors({...errors, email: ''});
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  cursorColor={colors.text}
                  selectionColor={colors.text}
                  accessibilityLabel="Email"
                />
              </View>
              {errors.email ? (
                <Text style={[styles.errorText, styles.authErrorText, { color: colors.danger }]}>{errors.email}</Text>
              ) : null}
            </View>

            <View style={[styles.divider, { backgroundColor: colors.hairline }]} />

              <View>
              <View style={[styles.authField, styles.passwordRow]}>
                <TextInput
                  style={[styles.authInput, styles.passwordInput, { color: colors.text }]}
                  placeholder={isSignUp ? 'Password (at least 6 characters)' : 'Password'}
                  placeholderTextColor={colors.textMuted}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (errors.password) setErrors({...errors, password: ''});
                  }}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  cursorColor={colors.text}
                  selectionColor={colors.text}
                  accessibilityLabel="Password"
                />
                <TouchableOpacity
                  style={styles.passwordToggle}
                  onPress={() => setShowPassword(!showPassword)}
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Ionicons 
                    name={showPassword ? "eye-off-outline" : "eye-outline"} 
                    size={20} 
                    color={colors.textMuted} 
                  />
                </TouchableOpacity>
              </View>
              {errors.password ? (
                <Text style={[styles.errorText, styles.authErrorText, { color: colors.danger }]}>{errors.password}</Text>
              ) : null}
            </View>
            </View>

            {!isSignUp && (
              <TouchableOpacity
                style={styles.forgotPasswordLink}
                onPress={() => {
                  setResetEmail(email);
                  setShowForgotPasswordModal(true);
                }}
              >
                <Text style={[type.dateLine, { color: colors.textMuted }]}>
                  Forgot password?
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[
                styles.authButton, 
                { 
                  backgroundColor: loading ? colors.card : colors.text,
                }
              ]}
              onPress={handleAuth}
              disabled={loading}
            >
              <Text style={[styles.authButtonText, { color: loading ? colors.textMuted : colors.background }]}>
                {loading ? 'Please wait...' : (isSignUp ? 'Sign Up' : 'Sign In')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.switchButton}
              onPress={() => {
                setIsSignUp(!isSignUp);
                // Reset sign-up specific fields when switching
                if (!isSignUp) {
                  setDateOfBirth(null);
                  setShowDatePicker(false);
                }
              }}
            >
              <Text style={styles.switchText}>
                <Text style={{ color: colors.textMuted }}>
                  {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
                </Text>
                <Text style={[styles.switchAction, { color: colors.text }]}>
                  {isSignUp ? 'Sign in' : 'Sign up'}
                </Text>
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={[type.caption, styles.footerText, { color: colors.textMuted }]}>
              Build habits. Stay consistent.
            </Text>
          </View>
        </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={showEmailExistsModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowEmailExistsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Ionicons name="warning-outline" size={48} color={colors.danger} style={styles.modalIcon} />
            <Text style={[styles.modalTitle, { color: colors.text }]}>Account Already Exists</Text>
            <Text style={[styles.modalMessage, { color: colors.textMuted }]}>
              An account with this email already exists. Please try signing in instead.
            </Text>
            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: colors.text }]}
              onPress={() => {
                setShowEmailExistsModal(false);
                setIsSignUp(false);
              }}
            >
              <Text style={[styles.modalButtonText, { color: colors.background }]}>OK, Switch to Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showForgotPasswordModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowForgotPasswordModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Ionicons name="mail-outline" size={48} color={colors.text} style={styles.modalIcon} />
            <Text style={[styles.modalTitle, { color: colors.text }]}>Reset Password</Text>
            <Text style={[styles.modalMessage, { color: colors.textMuted }]}>
              Enter your email address and we'll send you a link to reset your password.
            </Text>
            <View style={styles.modalInputContainer}>
              <TextInput
                style={[styles.modalInput, { 
                  backgroundColor: colors.background,
                  color: colors.text,
                  borderColor: colors.hairline,
                }]}
                placeholder="Email"
                placeholderTextColor={colors.textMuted}
                value={resetEmail}
                onChangeText={setResetEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                cursorColor={colors.text}
                selectionColor={colors.text}
              />
            </View>
            <View style={styles.modalButtonContainer}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.text }]}
                onPress={handleForgotPassword}
              >
                <Text style={[styles.modalButtonText, { color: colors.background }]}>Send Reset Link</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.hairline }]}
                onPress={() => setShowForgotPasswordModal(false)}
              >
                <Text style={[styles.modalButtonText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingContent: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    gap: 24,
  },
  loadingIndicator: {
    alignItems: 'center',
    gap: 12,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
  },
  header: {
    paddingHorizontal: 6,
    marginBottom: 28,
    alignItems: 'flex-start',
  },
  headline: {
    marginTop: 20,
    fontFamily: 'NotoSerifDisplay_600SemiBold_Italic',
    fontSize: 52,
    lineHeight: 54,
    textAlign: 'left',
    width: '100%',
  },
  form: {
    marginBottom: 24,
  },
  formCard: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  field: {
    paddingHorizontal: 16,
    paddingTop: 13,
    paddingBottom: 14,
  },
  divider: {
    height: 1,
    marginLeft: 16,
  },
  input: {
    marginTop: 4,
    padding: 0,
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    lineHeight: 22,
  },
  authField: {
    height: 56,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  authInput: {
    padding: 0,
    fontFamily: 'DMSans_500Medium',
    fontSize: 17,
    lineHeight: 22,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    paddingRight: 8,
  },
  passwordToggle: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authErrorText: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  dateField: {
    minHeight: 44,
    justifyContent: 'center',
  },
  errorText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 6,
  },
  authButton: {
    minHeight: 54,
    borderRadius: 99,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  authButtonText: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 16,
    lineHeight: 22,
  },
  switchButton: {
    marginTop: 20,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
  },
  switchAction: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 16,
    lineHeight: 22,
  },
  forgotPasswordLink: {
    alignSelf: 'flex-end',
    marginTop: 8,
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  footer: {
    marginTop: 'auto',
    alignItems: 'center',
    paddingTop: 16,
  },
  footerText: {
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
  },
  modalIcon: {
    marginBottom: 16,
  },
  modalTitle: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 20,
    lineHeight: 26,
    marginBottom: 12,
    textAlign: 'center',
  },
  modalMessage: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  modalButton: {
    width: '100%',
    minHeight: 54,
    paddingHorizontal: 16,
    borderRadius: 99,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonText: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 16,
    lineHeight: 22,
  },
  modalInputContainer: {
    width: '100%',
    marginBottom: 20,
  },
  modalInput: {
    width: '100%',
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
  },
  modalButtonContainer: {
    gap: 12,
    width: '100%',
  },
  datePickerModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  datePickerModalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
  },
  datePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
  },
  datePickerCloseButton: {
    minHeight: 44,
    paddingVertical: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  datePickerCloseButtonText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 16,
    lineHeight: 22,
  },
});
