
import { useCallback, useState } from 'react';
import {
  Redirect,
  router,
  useFocusEffect,
} from 'expo-router';

import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import {
  demoApi,
  type SavedOrder,
  type OrderDetails,
} from '../lib/api';

import { useSession } from '../context/SessionContext';

function money(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export default function OrderScreen() {

  const { session } = useSession();

  const [orders, setOrders] =
    useState<SavedOrder[]>([]);

  const [details, setDetails] =
    useState<OrderDetails | null>(null);

  const [selectedId, setSelectedId] =
    useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);

  const token = session?.token;

  const allowed =
    session?.user.role === 'server' ||
    session?.user.role === 'manager';

  // Load saved orders
  
// Automatically refresh saved orders
useFocusEffect(

  useCallback(() => {

    if (!token || !allowed) return;

    const authToken = token;

    let active = true;
    let busy = false;

    setLoading(true);
    setError('');
    setDetails(null);

    async function loadOrders() {

      if (busy) return;

      busy = true;

      try {

        // Retrieve the latest orders
        const result = await demoApi.orders(
          authToken
        );

        // Retrieve selected order details
        let selectedOrder: OrderDetails | null = null;

        if (selectedId !== null) {

          selectedOrder = await demoApi.getOrder(
            authToken,
            selectedId
          );

        }

        if (active) {

          setOrders(result);
          setDetails(selectedOrder);
          setError('');

        }

      } catch (err) {

        if (active) {

          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load orders.'
          );

        }

      } finally {

        busy = false;

        if (active) {
          setLoading(false);
        }

      }

    }

    // Retrieve orders immediately
    loadOrders();

    // Automatically refresh every four seconds
    const timer = setInterval(
      loadOrders,
      4000
    );

    // Stop the timer when leaving the screen
    return () => {
      active = false;
      clearInterval(timer);
    };

  }, [token, allowed, refresh, selectedId])

);


  // Protect the page
  if (!session) {
    return <Redirect href="/" />;
  }

  if (!allowed) {
    return <Redirect href="/dashboard" />;
  }

  return (

    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
    >

      <Pressable
        style={styles.backButton}
        onPress={() => {

          if (router.canGoBack()) {
            router.back();
          } else {
            router.replace('/dashboard');
          }

        }}
      >
        <Text style={styles.buttonText}>
          Go Back
        </Text>
      </Pressable>

      <Text style={styles.title}>
        Saved Orders
      </Text>

      <Text style={styles.subtitle}>
        All-in-One Order Management
      </Text>

      <Pressable
        style={styles.button}
        onPress={() => setRefresh(n => n + 1)}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          Refresh Orders
        </Text>
      </Pressable>

      {loading && (

        <ActivityIndicator
          size="large"
          color="#31D6B2"
          style={{ margin: 25 }}
        />

      )}

      {error !== '' && (

        <Text style={styles.error}>
          {error}
        </Text>

      )}

      {!loading &&
        !error &&
        orders.length === 0 && (

          <Text style={styles.subtitle}>
            No saved orders were found.
          </Text>

      )}

      {/* Display saved orders */}

      {!loading && !error && orders.map((order) => (

        <View key={order.id} style={styles.card}>

          <Text style={styles.heading}>
            Order #{order.id}
          </Text>

          <Text style={styles.status}>
            Status: {order.status.toUpperCase()}
          </Text>

          <Text style={styles.price}>
            Total: {money(order.total_cents)}
          </Text>

          <Pressable
            style={styles.button}
            onPress={() =>
              setSelectedId(
                selectedId === order.id
                  ? null
                  : order.id
              )
            }
          >

            <Text style={styles.buttonText}>
              {selectedId === order.id
                ? 'Hide Details'
                : 'View Details'}
            </Text>

          </Pressable>

          {/* Display individual products */}

          {selectedId === order.id &&
            details &&
            details.id === order.id && (

            <View style={styles.details}>

              <Text style={styles.heading}>
                Order Items
              </Text>

              {details.items.map((item, index) => (

                <View
                  key={`${item.product_id}-${index}`}
                  style={styles.item}
                >

                  <Text style={styles.itemName}>
                    {item.name}
                  </Text>

                  <Text style={styles.itemText}>
                    Quantity: {item.qty}
                  </Text>

                  <Text style={styles.itemText}>
                    Station: {item.station}
                  </Text>

                  <Text style={styles.price}>
                    {money(
                      item.unit_price_cents *
                      item.qty
                    )}
                  </Text>

                </View>

              ))}

              <Text style={styles.price}>
                Confirmed Total:{' '}
                {money(details.total_cents)}
              </Text>

            </View>

          )}

        </View>

      ))}

      <Text style={styles.footer}>
        All-in-One | Order Management
      </Text>

    </ScrollView>

  );
}

const styles = StyleSheet.create({

  page: {
    flex: 1,
    backgroundColor: '#0F2034',
  },

  content: {
    padding: 20,
    paddingTop: 65,
    paddingBottom: 45,
  },

  title: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  subtitle: {
    color: '#A6BECC',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 20,
  },

  card: {
    backgroundColor: 'white',
    borderRadius: 14,
    padding: 20,
    marginBottom: 15,
  },

  heading: {
    color: '#0F2034',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  status: {
    color: '#243B53',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  price: {
    color: '#0E927D',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  details: {
    borderTopWidth: 1,
    borderTopColor: '#CCCCCC',
    marginTop: 15,
    paddingTop: 15,
  },

  item: {
    backgroundColor: '#F1F5F9',
    padding: 15,
    borderRadius: 8,
    marginBottom: 12,
  },

  itemName: {
    color: '#0F2034',
    fontSize: 18,
    fontWeight: 'bold',
  },

  itemText: {
    color: '#64748B',
    marginVertical: 5,
  },

  button: {
    backgroundColor: '#0E927D',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },

  backButton: {
    backgroundColor: '#243B53',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },

  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 15,
  },

  error: {
    color: '#FCA5A5',
    textAlign: 'center',
    marginVertical: 20,
  },

  footer: {
    color: '#A6BECC',
    textAlign: 'center',
    marginTop: 25,
  },

});


