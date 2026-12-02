
import {
  useCallback,
  useRef,
  useState,
} from 'react';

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
  type OrderDetails,
} from '../lib/api';

import { useSession } from '../context/SessionContext';

export default function KitchenScreen() {

  // Get the signed-in employee
  const { session } = useSession();

  const token = session?.token;
  const role = session?.user.role;

  // Decide which orders the employee should see
  const station =
    role === 'kitchen'
      ? 'kitchen'
      : role === 'bartender'
        ? 'bar'
        : null;

  // Store customer orders
  const [orders, setOrders] =
    useState<OrderDetails[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [refresh, setRefresh] = useState(0);

  // Track which order is being updated
  const [updating, setUpdating] =
    useState<number | null>(null);

  const updateLock = useRef(false);

  // Load orders while the screen is open
  useFocusEffect(

    useCallback(() => {

      if (!token || !station) return;

      const authToken = token;
      const currentStation = station;

      let active = true;
      let busy = false;

      setLoading(true);
      setError('');

      async function loadOrders() {

        if (busy || updateLock.current) return;

        busy = true;

        try {

          // Retrieve orders for this station
          const result = await demoApi.orders(
            authToken,
            currentStation
          );

          // Only display active and ready orders
          const relevantOrders = result.filter(
            (order) =>
              order.status === 'submitted' ||
              order.status === 'preparing' ||
              order.status === 'ready'
          );

          // Retrieve the products in each order
          const details = await Promise.all(

            relevantOrders.map((order) =>
              demoApi.getOrder(
                authToken,
                order.id
              )
            )

          );

          if (active) {

            setOrders(
              details.filter(
                (order) =>
                  order.status === 'submitted' ||
                  order.status === 'preparing' ||
                  order.status === 'ready'
              )
            );

            setError('');

          }

        } catch (err) {

          if (active) {

            setError(
              err instanceof Error
                ? err.message
                : 'Unable to retrieve orders.'
            );

          }

        } finally {

          busy = false;

          if (active) {
            setLoading(false);
          }

        }

      }

      // Load immediately
      loadOrders();

      // Refresh every four seconds
      const timer = setInterval(
        loadOrders,
        4000
      );

      // Stop refreshing when leaving the screen
      return () => {
        active = false;
        clearInterval(timer);
      };

    }, [token, station, refresh])

  );

  // Require a signed-in employee
  if (!session) {
    return <Redirect href="/" />;
  }

  // Only kitchen and bartender roles
  if (!station) {
    return <Redirect href="/dashboard" />;
  }

  // Update the customer's order status
  async function changeStatus(
    order: OrderDetails,
    newStatus: 'preparing' | 'ready'
  ) {

    if (!session || updateLock.current) {
      return;
    }

    // Mixed-station orders are not supported
    // by the current preparation workflow
    const mixedOrder = order.items.some(
      (item) => item.station !== station
    );

    if (mixedOrder) {

      setMessage(
        'Mixed food and drink orders require separate preparation tickets.'
      );

      return;

    }

    updateLock.current = true;

    setUpdating(order.id);
    setMessage('');

    try {

      const result = await demoApi.updateStatus(
        session.token,
        order.id,
        newStatus
      );

      // Update the displayed status immediately
      setOrders((currentOrders) =>

        currentOrders.map((item) =>
          item.id === order.id
            ? {
                ...item,
                status: result.status,
              }
            : item
        )

      );

      setMessage(
        `Order #${order.id} is now ${result.status}.`
      );

    } catch (err) {

      setMessage(
        err instanceof Error
          ? err.message
          : 'Unable to update order. Refresh before trying again.'
      );

    } finally {

      updateLock.current = false;
      setUpdating(null);

      // Retrieve the latest database information
      setRefresh((value) => value + 1);

    }

  }

  // Count orders in each preparation stage
  const incomingCount = orders.filter(
    (order) => order.status === 'submitted'
  ).length;

  const preparingCount = orders.filter(
    (order) => order.status === 'preparing'
  ).length;

  const readyCount = orders.filter(
    (order) => order.status === 'ready'
  ).length;

  return (

    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
    >

      <Pressable
        style={styles.backButton}
        disabled={updating !== null}
        onPress={() => {
          if (router.canGoBack()) {
            router.back();
          } else {
            router.replace('/dashboard');
          }
        }}
      >

        <Text style={styles.buttonText}>
          Back to Dashboard
        </Text>

      </Pressable>

      <Text style={styles.title}>
        {station === 'kitchen'
          ? 'Kitchen Order Queue'
          : 'Bartender Order Queue'}
      </Text>

      <Text style={styles.subtitle}>
        {session.user.email}
      </Text>

      {/* Order counters */}

      <View style={styles.summary}>

        <View style={styles.summaryCard}>

          <Text style={styles.summaryNumber}>
            {incomingCount}
          </Text>

          <Text style={styles.summaryLabel}>
            Incoming
          </Text>

        </View>

        <View style={styles.summaryCard}>

          <Text style={styles.summaryNumber}>
            {preparingCount}
          </Text>

          <Text style={styles.summaryLabel}>
            Preparing
          </Text>

        </View>

        <View style={styles.summaryCard}>

          <Text style={styles.summaryNumber}>
            {readyCount}
          </Text>

          <Text style={styles.summaryLabel}>
            Ready
          </Text>

        </View>

      </View>

      {/* Manual refresh button */}

      <Pressable
        style={styles.button}
        disabled={updating !== null}
        onPress={() =>
          setRefresh((value) => value + 1)
        }
      >

        <Text style={styles.buttonText}>
          Refresh Orders
        </Text>

      </Pressable>

      <Text style={styles.subtitle}>
        Automatically refreshes every 4 seconds
      </Text>

      {/* Loading indicator */}

      {loading && (

        <ActivityIndicator
          size="large"
          color="#31D6B2"
          style={{ margin: 20 }}
        />

      )}

      {/* Error and status messages */}

      {error !== '' && (

        <Text style={styles.error}>
          {error}
        </Text>

      )}

      {message !== '' && (

        <Text style={styles.message}>
          {message}
        </Text>

      )}

      {!loading &&
        !error &&
        orders.length === 0 && (

          <Text style={styles.subtitle}>
            No orders for this station.
          </Text>

      )}

      {/* Display customer orders */}

      {orders.map((order) => {

        // Only show items for this employee's station
        const stationItems = order.items.filter(
          (item) => item.station === station
        );

        const mixedOrder = order.items.some(
          (item) => item.station !== station
        );

        if (stationItems.length === 0) {
          return null;
        }

        return (

          <View
            key={order.id}
            style={styles.card}
          >

            <Text style={styles.heading}>
              Order #{order.id}
            </Text>

            <Text
              style={[
                styles.status,
                order.status === 'submitted' &&
                  styles.submitted,
                order.status === 'preparing' &&
                  styles.preparing,
                order.status === 'ready' &&
                  styles.ready,
              ]}
            >

              {order.status.toUpperCase()}

            </Text>

            <Text style={styles.date}>
              Created: {order.created_at || 'Unavailable'}
            </Text>

            {/* Display products and quantities */}

            {stationItems.map((item, index) => (

              <View
                key={`${item.product_id}-${index}`}
                style={styles.item}
              >

                <Text style={styles.itemName}>
                  {item.name}
                </Text>

                <Text style={styles.quantity}>
                  Qty: {item.qty}
                </Text>

              </View>

            ))}

            {/* Warn about mixed orders */}

            {mixedOrder &&
              order.status !== 'ready' && (

                <Text style={styles.warning}>
                  Mixed food and drink order.
                  Status updates are disabled for
                  this order in the current demo.
                </Text>

            )}

            {/* Start Preparing button */}

            {!mixedOrder &&
              order.status === 'submitted' && (

                <Pressable
                  style={[
                    styles.prepareButton,
                    (updating !== null || !!error || loading) &&
                      styles.disabledButton,
                  ]}
                  disabled={
                    updating !== null || !!error || loading
                  }
                  onPress={() =>
                    changeStatus(
                      order,
                      'preparing'
                    )
                  }
                >

                  <Text style={styles.buttonText}>
                    {updating === order.id
                      ? 'Updating...'
                      : 'Start Preparing'}
                  </Text>

                </Pressable>

            )}

            {/* Mark Ready button */}

            {!mixedOrder &&
              order.status === 'preparing' && (

                <Pressable
                  style={[
                    styles.readyButton,
                    (updating !== null || !!error || loading) &&
                      styles.disabledButton,
                  ]}
                  disabled={
                    updating !== null || !!error || loading
                  }
                  onPress={() =>
                    changeStatus(
                      order,
                      'ready'
                    )
                  }
                >

                  <Text style={styles.buttonText}>
                    {updating === order.id
                      ? 'Updating...'
                      : 'Mark Ready'}
                  </Text>

                </Pressable>

            )}

            {/* Ready confirmation */}

            {order.status === 'ready' && (

              <Text style={styles.readyMessage}>
                ✓ Order ready for delivery
              </Text>

            )}

          </View>

        );

      })}

      <Text style={styles.footer}>
        All-in-One | Order Preparation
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
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },

  subtitle: {
    color: '#A6BECC',
    textAlign: 'center',
    marginVertical: 15,
  },

  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },

  summaryCard: {
    flex: 1,
    backgroundColor: '#243B53',
    padding: 12,
    marginHorizontal: 4,
    borderRadius: 10,
    alignItems: 'center',
  },

  summaryNumber: {
    color: '#31D6B2',
    fontSize: 28,
    fontWeight: 'bold',
  },

  summaryLabel: {
    color: 'white',
    fontSize: 12,
    marginTop: 5,
  },

  card: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 14,
    marginBottom: 15,
  },

  heading: {
    color: '#0F2034',
    fontSize: 23,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  status: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  submitted: {
    color: '#2563EB',
  },

  preparing: {
    color: '#D97706',
  },

  ready: {
    color: '#15803D',
  },

  date: {
    color: '#64748B',
    fontSize: 12,
    marginBottom: 15,
  },

  item: {
    backgroundColor: '#F1F5F9',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  itemName: {
    fontSize: 18,
    color: '#0F2034',
    fontWeight: 'bold',
    flex: 1,
  },

  quantity: {
    fontSize: 17,
    color: '#0E927D',
    fontWeight: 'bold',
  },

  button: {
    backgroundColor: '#0E927D',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },

  backButton: {
    backgroundColor: '#243B53',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },

  prepareButton: {
    backgroundColor: '#D97706',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },

  readyButton: {
    backgroundColor: '#15803D',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },

  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 15,
  },

  disabledButton: {
    opacity: 0.5,
  },

  readyMessage: {
    color: '#15803D',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: 'bold',
    marginTop: 15,
  },

  error: {
    color: '#FCA5A5',
    textAlign: 'center',
    marginBottom: 20,
  },

  message: {
    color: '#A6BECC',
    textAlign: 'center',
    marginBottom: 20,
  },

  warning: {
    color: '#B45309',
    marginTop: 10,
    fontWeight: '600',
  },

  footer: {
    color: '#A6BECC',
    textAlign: 'center',
    marginTop: 25,
  },

});
