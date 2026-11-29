
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { saveToken } from '../lib/auth';
import { getProfile } from '../lib/api';

const CANVAS_URL = 'https://lbschools.instructure.com';

export default function LoginScreen() {
  const [token, setToken] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setError('');

    if (!token.trim()) {
      setError('Please enter your Canvas access token.');
      return;
    }

    setLoading(true);

    try {
      const profile = await getProfile(token.trim());

      if (!profile || !profile.id) {
        throw new Error('Unable to verify your Canvas account.');
      }

      await saveToken(token.trim());

      setToken('');
      router.replace('/');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to Canvas.'
      );
    } finally {
      setLoading(false);
    }
  };

  const openCanvas = async () => {
    try {
      await Linking.openURL(
        `${CANVAS_URL}/profile/settings`
      );
    } catch {
      setError('Unable to open Canvas.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={
          Platform.OS === 'ios' ? 'padding' : undefined
        }
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brand}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>S</Text>
            </View>

            <Text style={styles.brandName}>
              StudentHub
            </Text>

            <Text style={styles.tagline}>
              Your school life, organized.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.eyebrow}>
              YOUR STUDENT WORKSPACE
            </Text>

            <Text style={styles.title}>
              Welcome back.
            </Text>

            <Text style={styles.description}>
              Connect your Canvas account to manage
              assignments, deadlines, and student resources
              in one place.
            </Text>

            <Text style={styles.label}>
              School Canvas
            </Text>

            <View style={styles.schoolBox}>
              <View style={styles.schoolDot} />

              <View style={styles.schoolInfo}>
                <Text style={styles.schoolName}>
                  Long Beach Unified School District
                </Text>

                <Text style={styles.schoolUrl}>
                  lbschools.instructure.com
                </Text>
              </View>
            </View>

            <Text style={styles.label}>
              Canvas access token
            </Text>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={token}
                onChangeText={setToken}
                placeholder="Enter your access token"
                placeholderTextColor="#94A3B8"
                secureTextEntry={!showToken}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
                onSubmitEditing={handleLogin}
              />

              <Pressable
                onPress={() => setShowToken(!showToken)}
                style={styles.showButton}
              >
                <Text style={styles.showText}>
                  {showToken ? 'Hide' : 'Show'}
                </Text>
              </Pressable>
            </View>

            {!!error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>
                  {error}
                </Text>
              </View>
            )}

            <Pressable
              onPress={handleLogin}
              disabled={loading}
              style={[
                styles.loginButton,
                loading && styles.disabledButton,
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.loginText}>
                  Connect to Canvas
                </Text>
              )}
            </Pressable>

            <View style={styles.divider} />

            <Text style={styles.helpTitle}>
              Need an access token?
            </Text>

            <Text style={styles.helpDescription}>
              If your school permits personal access
              tokens, follow these steps:
            </Text>

            {[
              'Sign in to your Canvas account.',
              'Open Account, then Settings.',
              'Find Approved Integrations.',
              'Select New Access Token.',
              'Name the token StudentHub.',
              'Copy the token and paste it above.',
            ].map((step, index) => (
              <View key={index} style={styles.step}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>
                    {index + 1}
                  </Text>
                </View>

                <Text style={styles.stepText}>
                  {step}
                </Text>
              </View>
            ))}

            <Pressable
              onPress={openCanvas}
              style={styles.canvasButton}
            >
              <Text style={styles.canvasButtonText}>
                Open Canvas settings
              </Text>
            </Pressable>

            <Text style={styles.securityNote}>
              Never share your access token with anyone.
              If token creation is unavailable, contact
              your school administrator.
            </Text>
          </View>

          <Text style={styles.footer}>
            StudentHub is an independent student project
            and is not officially affiliated with Canvas
            or LBUSD.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FC',
  },

  keyboard: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingVertical: 40,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },

  brand: {
    alignItems: 'center',
    marginBottom: 30,
  },

  logo: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#3157D5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },

  logoText: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: '800',
  },

  brandName: {
    color: '#172033',
    fontSize: 25,
    fontWeight: '800',
  },

  tagline: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 5,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  eyebrow: {
    color: '#3157D5',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 10,
  },

  title: {
    color: '#172033',
    fontSize: 30,
    fontWeight: '800',
  },

  description: {
    color: '#64748B',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10,
    marginBottom: 26,
  },

  label: {
    color: '#172033',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 9,
  },

  schoolBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F7FC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 14,
    marginBottom: 22,
    gap: 12,
  },

  schoolDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#3157D5',
  },

  schoolInfo: {
    flex: 1,
  },

  schoolName: {
    color: '#172033',
    fontSize: 12,
    fontWeight: '700',
  },

  schoolUrl: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 4,
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },

  input: {
    flex: 1,
    minWidth: 0,
    padding: 15,
    fontSize: 14,
    color: '#172033',
  },

  showButton: {
    paddingHorizontal: 14,
    paddingVertical: 15,
  },

  showText: {
    color: '#3157D5',
    fontSize: 12,
    fontWeight: '700',
  },

  loginButton: {
    backgroundColor: '#3157D5',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 18,
  },

  disabledButton: {
    opacity: 0.6,
  },

  loginText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  errorBox: {
    backgroundColor: '#FEF2F2',
    padding: 12,
    borderRadius: 10,
    marginTop: 12,
  },

  errorText: {
    color: '#B91C1C',
    fontSize: 12,
    lineHeight: 19,
  },

  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 25,
  },

  helpTitle: {
    color: '#172033',
    fontSize: 16,
    fontWeight: '700',
  },

  helpDescription: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
    marginBottom: 16,
  },

  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },

  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E9EEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  stepNumberText: {
    color: '#3157D5',
    fontSize: 11,
    fontWeight: '700',
  },

  stepText: {
    flex: 1,
    color: '#475569',
    fontSize: 12,
    lineHeight: 18,
  },

  canvasButton: {
    borderWidth: 1,
    borderColor: '#D5DFF5',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginTop: 10,
  },

  canvasButtonText: {
    color: '#3157D5',
    fontSize: 13,
    fontWeight: '700',
  },

  securityNote: {
    color: '#64748B',
    fontSize: 11,
    lineHeight: 17,
    marginTop: 16,
  },

  footer: {
    color: '#94A3B8',
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 17,
    marginTop: 24,
  },
});