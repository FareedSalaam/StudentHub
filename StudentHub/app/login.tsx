import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { saveToken, startDemo } from '../lib/auth';
import { getProfile } from '../lib/api';

export default function LoginScreen() {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  async function handleDemo() {
    setError('');
    setToken('');

    try {
      await startDemo();
    } catch {
      setError('Unable to start demo mode.');
    }
  }

  async function connectCanvas() {
    if (!token.trim()) {
      setError('Please enter your Canvas access token.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const profile = await getProfile(token.trim());

      if (!profile || !profile.id) {
        throw new Error('Unable to verify your Canvas account.');
      }

      await saveToken(token.trim());
      setToken('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to Canvas.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.logo}>
            <Text style={styles.logoText}>SH</Text>
          </View>

          <Text style={styles.brand}>StudentHub</Text>

          <Text style={styles.tagline}>
            Your school life, organized.
          </Text>

          <View style={styles.card}>
            <Text style={styles.title}>
              Connect your account
            </Text>

            <Text style={styles.description}>
              Connect Canvas to access your assignments,
              courses, and upcoming deadlines.
            </Text>

            <Text style={styles.label}>School</Text>

            <View style={styles.schoolBox}>
              <Text style={styles.schoolName}>
                Long Beach Unified School District
              </Text>

              <Text style={styles.schoolUrl}>
                lbschools.instructure.com
              </Text>
            </View>

            <Text style={styles.label}>
              Canvas access token
            </Text>

            <View style={styles.inputRow}>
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
                onSubmitEditing={connectCanvas}
              />

              <Pressable
                onPress={() => setShowToken(!showToken)}
              >
                <Text style={styles.link}>
                  {showToken ? 'Hide' : 'Show'}
                </Text>
              </Pressable>
            </View>

            {!!error && (
              <Text style={styles.error}>{error}</Text>
            )}

            <Pressable
              style={[
                styles.button,
                loading && { opacity: 0.6 },
              ]}
              onPress={connectCanvas}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>
                  Connect Canvas
                </Text>
              )}
            </Pressable>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />

              <Text style={styles.orText}>OR</Text>

              <View style={styles.dividerLine} />
            </View>

            <Pressable
              onPress={handleDemo}
              disabled={loading}
              style={[
                styles.demoButton,
                loading && { opacity: 0.6 },
              ]}
            >
              <Text style={styles.demoButtonText}>
                Explore Demo
              </Text>
            </Pressable>

            <Text style={styles.demoDescription}>
              Explore StudentHub using fictional courses
              and assignments. No Canvas account required.
            </Text>

            <Pressable
              onPress={() => setShowHelp(!showHelp)}
              style={styles.helpButton}
            >
              <Text style={styles.link}>
                {showHelp
                  ? 'Hide instructions'
                  : 'How do I connect my account?'}
              </Text>
            </Pressable>

            {showHelp && (
              <View style={styles.helpBox}>
                <Text style={styles.helpTitle}>
                  Canvas account setup
                </Text>

                <Text style={styles.helpText}>
                  1. Sign in to your school Canvas account.
                  {'\n\n'}
                  2. Open Account and select Settings.
                  {'\n\n'}
                  3. If your school permits access tokens,
                  look for Approved Integrations and
                  New Access Token.
                  {'\n\n'}
                  4. Follow your school's authorization
                  requirements and enter your token here.
                </Text>

                <Pressable
                  onPress={async () => {
                    try {
                      await Linking.openURL(
                        'https://lbschools.instructure.com'
                      );
                    } catch {
                      setError('Unable to open Canvas.');
                    }
                  }}
                >
                  <Text style={styles.link}>
                    Open Canvas
                  </Text>
                </Pressable>

                <Text style={styles.securityNote}>
                  Never share your Canvas access token
                  with anyone.
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.footer}>
            StudentHub is an independent student project
            and is not affiliated with Canvas or LBUSD.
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

  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingVertical: 40,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },

  logo: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: '#3157D5',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },

  logoText: {
    fontSize: 25,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  brand: {
    fontSize: 32,
    fontWeight: '800',
    color: '#172033',
    textAlign: 'center',
  },

  tagline: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 30,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#172033',
  },

  description: {
    color: '#64748B',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
    marginBottom: 24,
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
  },

  schoolBox: {
    backgroundColor: '#F1F5F9',
    padding: 14,
    borderRadius: 12,
    marginBottom: 20,
  },

  schoolName: {
    color: '#172033',
    fontSize: 13,
    fontWeight: '700',
  },

  schoolUrl: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 4,
  },

  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
    gap: 10,
  },

  input: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 14,
    color: '#172033',
    fontSize: 14,
  },

  button: {
    backgroundColor: '#3157D5',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },

  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 20,
  },

  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E2E8F0',
  },

  orText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },

  demoButton: {
    borderWidth: 1.5,
    borderColor: '#3157D5',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    backgroundColor: '#F5F7FC',
  },

  demoButtonText: {
    color: '#3157D5',
    fontSize: 14,
    fontWeight: '700',
  },

  demoDescription: {
    color: '#64748B',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 17,
  },

  link: {
    color: '#3157D5',
    fontSize: 13,
    fontWeight: '700',
  },

  helpButton: {
    alignItems: 'center',
    marginTop: 24,
  },

  helpBox: {
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },

  helpTitle: {
    color: '#172033',
    fontWeight: '700',
    marginBottom: 10,
  },

  helpText: {
    color: '#475569',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 14,
  },

  securityNote: {
    color: '#64748B',
    fontSize: 11,
    lineHeight: 17,
    marginTop: 12,
  },

  error: {
    color: '#B91C1C',
    fontSize: 13,
    marginTop: 12,
  },

  footer: {
    color: '#94A3B8',
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 17,
    marginTop: 24,
  },
});