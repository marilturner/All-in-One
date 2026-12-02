
import { useState } from 'react';

import {
  Redirect,
  router,
} from 'expo-router';

import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from 'react-native';

import { demoApi } from '../lib/api';

import {
  useSession,
} from '../context/SessionContext';

export default function LoginScreen() {

  // Access the shared employee session
  const { session, signIn } = useSession();

  const [email, setEmail] = useState('');

  const [password, setPassword] = useState('');

  const [show, setShow] = useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState('');

  // Open dashboard if employee is signed in
  if (session) {
    return <Redirect href="/dashboard" />;
  }

  // Authenticate employee
  async function checkForm() {

    setError('');

    // Check empty fields
    if (!email.trim() || !password) {

      setError(
        'Enter your email and password.'
      );

      return;
    }

    // Check email format
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        email.trim()
      )
    ) {

      setError(
        'Enter a valid email address.'
      );

      return;
    }

    setLoading(true);

    try {

      // Verify employee through the backend
      const result = await demoApi.login(
        email.trim().toLowerCase(),
        password
      );

      // Clear the login form
      setEmail('');
      setPassword('');
      setShow(false);

      // Save employee and token in the session
      signIn(result);

      // Redirect above opens the dashboard

    } catch (err) {

      // Show login errors
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in.'
      );

    } finally {

      setLoading(false);

    }

  }

  return (

    <KeyboardAvoidingView
      style={styles.page}
      behavior={
        Platform.OS === 'ios'
          ? 'padding'
          : undefined
      }
    >

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >

        <Text style={styles.title}>
          All-in-One
        </Text>

        <Text style={styles.subtitle}>
          POS & Inventory Management
        </Text>

        <View style={styles.card}>

          <Text style={styles.heading}>
            Employee Login
          </Text>

          <Text style={styles.label}>
            Email
          </Text>

          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            placeholderTextColor="#888888"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!loading}
          />

          <Text style={styles.label}>
            Password
          </Text>

          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            placeholderTextColor="#888888"
            secureTextEntry={!show}
            autoCapitalize="none"
            autoCorrect={false}
            editable={!loading}
          />

          <Pressable
            onPress={() => setShow(!show)}
          >

            <Text style={styles.link}>
              {show ? 'Hide' : 'Show'} Password
            </Text>

          </Pressable>

          {/* Show login errors */}

          {error !== '' && (

            <Text style={styles.error}>
              {error}
            </Text>

          )}

          {/* Show loading indicator */}

          {loading && (

            <ActivityIndicator
              size="large"
              color="#0E927D"
              style={{ marginBottom: 15 }}
            />

          )}

          {/* Employee login button */}

          <Pressable
            style={[
              styles.button,
              loading && styles.disabledButton,
            ]}
            onPress={checkForm}
            disabled={loading}
          >

            <Text style={styles.buttonText}>
              {loading
                ? 'Signing In...'
                : 'Sign In'}
            </Text>

          </Pressable>

          {/* Backend connection test */}

          <Pressable
            style={styles.connectionButton}
            disabled={loading}
            onPress={() =>
              router.push('/connection-test')
            }
          >

            <Text style={styles.buttonText}>
              Test Backend Connection
            </Text>

          </Pressable>

        </View>

        <Text style={styles.footer}>
          Employee Portal | Version 0.2
        </Text>

      </ScrollView>

    </KeyboardAvoidingView>

  );
}

const styles = StyleSheet.create({

  page: {
    flex: 1,
    backgroundColor: '#0F2034',
  },

  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingVertical: 60,
  },

  title: {
    fontSize: 34,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },

  subtitle: {
    color: '#A6BECC',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },

  card: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
  },

  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F2034',
    marginBottom: 20,
  },

  label: {
    color: '#0F2034',
    fontWeight: '600',
  },

  input: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    padding: 12,
    marginTop: 6,
    marginBottom: 16,
    color: '#0F2034',
  },

  link: {
    color: '#0E927D',
    marginBottom: 16,
    textAlign: 'right',
  },

  button: {
    padding: 14,
    backgroundColor: '#0E927D',
    borderRadius: 8,
    alignItems: 'center',
  },

  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },

  connectionButton: {
    padding: 14,
    backgroundColor: '#243B53',
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },

  disabledButton: {
    opacity: 0.5,
  },

  error: {
    color: '#DC2626',
    marginBottom: 15,
    textAlign: 'center',
  },

  footer: {
    color: '#A6BECC',
    marginTop: 25,
    textAlign: 'center',
  },

});
