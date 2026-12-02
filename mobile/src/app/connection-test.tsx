
import { useState } from 'react';
import { router } from 'expo-router';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

export default function ConnectionTest() {

  // Store the connection message
  const [message, setMessage] = useState(
    'Press Connect to test your backend.'
  );

  // Track whether the app is connecting
  const [loading, setLoading] = useState(false);

  // Track whether the connection succeeded
  const [success, setSuccess] = useState(false);

  // Read the backend address from mobile/.env
  const apiUrl = process.env.EXPO_PUBLIC_API_URL;

  // Test the connection
  async function testConnection() {

    setSuccess(false);

    // Check that the API address exists
    if (!apiUrl) {
      setMessage(
        'Error: API address is missing from mobile/.env'
      );
      return;
    }

    setLoading(true);
    setMessage('Connecting to backend...');

    // Stop waiting after 10 seconds
    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, 10000);

    try {

      // Contact the backend health endpoint
      const response = await fetch(
        `${apiUrl}/health`,
        {
          method: 'GET',
          signal: controller.signal,
        }
      );

      // Check for HTTP errors
      if (!response.ok) {
        throw new Error(
          `HTTP Error: ${response.status}`
        );
      }

      // Read the backend response
      const data = await response.json();

      if (data.status !== 'ok') {
        throw new Error(
          'Backend returned an unexpected status.'
        );
      }

      // Display a successful connection
      setSuccess(true);

      setMessage('Backend connected: ok');

    } catch (error) {

      // Display a readable error
      setMessage(
        controller.signal.aborted
          ? 'Connection timed out. Check Wi-Fi and firewall.'
          : `Connection failed: ${
              error instanceof Error
                ? error.message
                : 'Unknown error'
            }`
      );

    } finally {

      // Stop the loading indicator
      clearTimeout(timeout);
      setLoading(false);

    }
  }

  return (
    <View style={styles.page}>

      <Text style={styles.title}>
        Backend Connection Test
      </Text>

      <Text style={styles.subtitle}>
        All-in-One POS & Inventory Management
      </Text>

      <View style={styles.card}>

        <Text style={styles.heading}>
          API Connection
        </Text>

        <Text style={styles.label}>
          Backend Address:
        </Text>

        <Text style={styles.address}>
          {apiUrl || 'Not configured'}
        </Text>

        <Text style={styles.label}>
          Connection Status:
        </Text>

        <Text
          style={[
            styles.message,
            success && styles.success,
          ]}
        >
          {message}
        </Text>

        {loading && (
          <ActivityIndicator
            size="large"
            color="#0E927D"
            style={{ marginBottom: 20 }}
          />
        )}

        <Pressable
          style={[
            styles.button,
            loading && styles.disabledButton,
          ]}
          onPress={testConnection}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Connecting...' : 'Connect'}
          </Text>
        </Pressable>

        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>
            Go Back
          </Text>
        </Pressable>

      </View>

      <Text style={styles.footer}>
        All-in-One | Development Test
      </Text>

    </View>
  );
}

const styles = StyleSheet.create({

  page: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#0F2034',
    padding: 24,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 10,
  },

  subtitle: {
    color: '#A6BECC',
    textAlign: 'center',
    marginBottom: 30,
  },

  card: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 16,
  },

  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F2034',
    marginBottom: 25,
  },

  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F2034',
    marginBottom: 8,
  },

  address: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 25,
  },

  message: {
    fontSize: 16,
    color: '#475569',
    marginBottom: 25,
  },

  success: {
    color: '#15803D',
    fontWeight: 'bold',
  },

  button: {
    backgroundColor: '#0E927D',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },

  disabledButton: {
    opacity: 0.5,
  },

  backButton: {
    backgroundColor: '#243B53',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },

  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },

  footer: {
    color: '#A6BECC',
    textAlign: 'center',
    marginTop: 30,
  },

});
