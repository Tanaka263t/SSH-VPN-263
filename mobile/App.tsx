import { StatusBar } from 'expo-status-bar';
import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type ConnectionProfile = {
  host: string;
  port: string;
  username: string;
};

const PROFILE_KEY = '1tap-ssh-profile';

export default function App() {
  const [host, setHost] = useState('');
  const [port, setPort] = useState('22');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [connected, setConnected] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void Promise.all([
      SecureStore.getItemAsync(PROFILE_KEY),
      SecureStore.getItemAsync('1tap-ssh-password'),
    ]).then(([profile, savedPassword]) => {
      if (profile) {
        try {
          const parsed = JSON.parse(profile) as ConnectionProfile;
          setHost(parsed.host);
          setPort(parsed.port);
          setUsername(parsed.username);
        } catch {
          // A missing or invalid profile is a normal first-run state.
        }
      }
      if (savedPassword) {
        setPassword(savedPassword);
      }
    });
  }, []);

  async function saveProfile() {
    if (!host.trim() || !username.trim()) {
      Alert.alert('Missing details', 'Enter a host and username.');
      return;
    }

    setSaving(true);
    try {
      await SecureStore.setItemAsync(
        PROFILE_KEY,
        JSON.stringify({ host: host.trim(), port: port.trim(), username: username.trim() }),
      );
      if (password) {
        await SecureStore.setItemAsync('1tap-ssh-password', password);
      }
      Alert.alert('Saved', 'Connection details saved securely on this device.');
    } finally {
      setSaving(false);
    }
  }

  function toggleConnection() {
    if (!host.trim() || !username.trim()) {
      Alert.alert('Missing details', 'Enter a host and username.');
      return;
    }
    setConnected((value) => !value);
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.safeArea}
    >
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>1TAP SSH</Text>
            <Text style={styles.title}>Connections</Text>
          </View>
          <View style={[styles.statusDot, connected && styles.statusDotOnline]} />
        </View>

        <View style={[styles.card, connected && styles.cardOnline]}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.cardLabel}>CURRENT SERVER</Text>
              <Text style={styles.cardName}>{host || 'New connection'}</Text>
            </View>
            <Text style={[styles.status, connected && styles.statusOnline]}>
              {connected ? 'CONNECTED' : 'READY'}
            </Text>
          </View>
          {host ? (
            <Text style={styles.cardDetail}>
              {username}@{host}:{port || '22'}
            </Text>
          ) : (
            <Text style={styles.cardDetail}>Add your SSH server details below</Text>
          )}
        </View>

        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Server details</Text>

          <Text style={styles.label}>Host</Text>
          <TextInput
            accessibilityLabel="Host"
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="server.example.com"
            placeholderTextColor="#76819A"
            style={styles.input}
            value={host}
            onChangeText={setHost}
          />

          <View style={styles.row}>
            <View style={styles.portField}>
              <Text style={styles.label}>Port</Text>
              <TextInput
                accessibilityLabel="Port"
                keyboardType="number-pad"
                maxLength={5}
                placeholder="22"
                placeholderTextColor="#76819A"
                style={styles.input}
                value={port}
                onChangeText={setPort}
              />
            </View>
            <View style={styles.usernameField}>
              <Text style={styles.label}>Username</Text>
              <TextInput
                accessibilityLabel="Username"
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="root"
                placeholderTextColor="#76819A"
                style={styles.input}
                value={username}
                onChangeText={setUsername}
              />
            </View>
          </View>

          <Text style={styles.label}>Password</Text>
          <TextInput
            accessibilityLabel="Password"
            autoCapitalize="none"
            placeholder="Stored securely"
            placeholderTextColor="#76819A"
            secureTextEntry
            style={styles.input}
            value={password}
            onChangeText={setPassword}
          />

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={() => void saveProfile()}
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
              disabled={saving}
            >
              <Text style={styles.secondaryButtonText}>{saving ? 'Saving...' : 'Save'}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={toggleConnection}
              style={({ pressed }) => [
                styles.connectButton,
                connected && styles.disconnectButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.connectButtonText}>
                {connected ? 'Disconnect' : 'Connect'}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#07111F',
  },
  container: {
    minHeight: '100%',
    paddingHorizontal: 20,
    paddingTop: 64,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  eyebrow: {
    color: '#55D6BE',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
  },
  title: {
    color: '#F7FAFC',
    fontSize: 32,
    fontWeight: '800',
    marginTop: 4,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#59657A',
  },
  statusDotOnline: {
    backgroundColor: '#55D6BE',
  },
  card: {
    borderRadius: 22,
    backgroundColor: '#111D2D',
    borderWidth: 1,
    borderColor: '#20304A',
    padding: 20,
    marginBottom: 16,
  },
  cardOnline: {
    borderColor: '#55D6BE',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  cardLabel: {
    color: '#76819A',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  cardName: {
    color: '#F7FAFC',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 6,
  },
  cardDetail: {
    color: '#AAB4C7',
    marginTop: 14,
  },
  status: {
    color: '#AAB4C7',
    fontSize: 11,
    fontWeight: '800',
  },
  statusOnline: {
    color: '#55D6BE',
  },
  formCard: {
    borderRadius: 22,
    backgroundColor: '#0D1828',
    borderWidth: 1,
    borderColor: '#1B2A40',
    padding: 20,
  },
  sectionTitle: {
    color: '#F7FAFC',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 18,
  },
  label: {
    color: '#AAB4C7',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  input: {
    height: 50,
    borderRadius: 12,
    backgroundColor: '#111D2D',
    borderWidth: 1,
    borderColor: '#20304A',
    color: '#F7FAFC',
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  portField: {
    flex: 0.36,
  },
  usernameField: {
    flex: 0.64,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  secondaryButton: {
    flex: 0.38,
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#34445F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: '#DCE5F2',
    fontWeight: '800',
  },
  connectButton: {
    flex: 0.62,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#55D6BE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disconnectButton: {
    backgroundColor: '#E56B6F',
  },
  connectButtonText: {
    color: '#07111F',
    fontWeight: '900',
  },
  pressed: {
    opacity: 0.72,
  },
});
