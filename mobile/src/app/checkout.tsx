
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import { Redirect, router } from 'expo-router';

import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';

import {
  demoApi,
  type SavedOrder,
  type ReceiptResponse,
} from '../lib/api';

import { useSession } from '../context/SessionContext';

// Convert cents to dollars
function money(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export default function CheckoutScreen() {

  // Get the signed-in employee
  const { session } = useSession();

  const token = session?.token;

  // Only servers and managers can use checkout
  const allowed =
    session?.user.role === 'server' ||
    session?.user.role === 'manager';

  // Store ready orders
  const [readyOrders, setReadyOrders] =
    useState<SavedOrder[]>([]);

  // Store completed orders
  const [paidOrders, setPaidOrders] =
    useState<SavedOrder[]>([]);

  // Store customer receipt
  const [receipt, setReceipt] =
    useState<ReceiptResponse | null>(null);

  // Loading and status messages
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Require verification after an uncertain payment
  const [needsRefresh, setNeedsRefresh] =
    useState(false);

  // Prevent repeated payment button presses
  const actionLock = useRef(false);

  // Run one action at a time
  const runAction = useCallback(
    async (action: () => Promise<void>) => {

      if (actionLock.current) return;

      actionLock.current = true;

      setBusy(true);
      setError('');

      try {

        await action();

      } catch (err) {

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to complete request.'
        );

      } finally {

        actionLock.current = false;
        setBusy(false);

      }

    },
    []
  );

  // Retrieve ready and paid orders
  const loadOrders = useCallback(
    async (authToken: string) => {

      const [ready, paid] = await Promise.all([

        demoApi.checkoutOrders(
          authToken,
          'ready'
        ),

        demoApi.checkoutOrders(
          authToken,
          'paid'
        ),

      ]);

      setReadyOrders(
        ready.filter(
          (order) => order.status === 'ready'
        )
      );

      setPaidOrders(
        paid.filter(
          (order) => order.status === 'paid'
        )
      );

      setNeedsRefresh(false);

    },
    []
  );

  // Load orders when checkout opens
  useEffect(() => {

    if (!token || !allowed) return;

    const authToken = token;

    void runAction(async () => {

      await loadOrders(authToken);

    });

  }, [token, allowed, runAction, loadOrders]);

  // Require the employee to sign in
  if (!session) {
    return <Redirect href="/" />;
  }

  // Restrict checkout to servers and managers
  if (!allowed) {
    return <Redirect href="/dashboard" />;
  }

  // Refresh ready and completed orders
  function refreshOrders() {

    if (!token) return;

    const authToken = token;

    void runAction(async () => {

      await loadOrders(authToken);

      setMessage('Orders refreshed.');

    });

  }

  // Retrieve an existing customer receipt
  async function showReceipt(orderId: number) {

    if (!token) return;

    const authToken = token;

    await runAction(async () => {

      setReceipt(null);
      setMessage('');

      const result = await demoApi.receipt(
        authToken,
        orderId
      );

      setReceipt(result);

    });

  }

  // Complete the simulated customer payment
  async function completeSale(order: SavedOrder) {

    if (
      !token ||
      actionLock.current ||
      needsRefresh ||
      order.status !== 'ready'
    ) {
      return;
    }

    const authToken = token;

    await runAction(async () => {

      setMessage('');
      setReceipt(null);

      try {

        // Complete the sale through the backend
        const result =
          await demoApi.completeMockSale(
            authToken,
            order.id
          );

        // Verify payment confirmation
        if (
          result.status !== 'paid' ||
          result.order_id !== order.id
        ) {

          throw new Error(
            'Unexpected payment response.'
          );

        }

        setMessage(
          `Order #${order.id} completed successfully.`
        );

      } catch (err) {

        // A connection error does not necessarily
        // mean that the payment failed.
        setNeedsRefresh(true);

        const originalError =
          err instanceof Error
            ? err.message
            : 'Payment confirmation failed.';

        // Check the current database status
        let currentOrder;

        try {

          currentOrder = await demoApi.getOrder(
            authToken,
            order.id
          );

        } catch {

          throw new Error(
            originalError +
            ' Payment status could not be verified. ' +
            'Refresh Orders before trying again.'
          );

        }

        // Prevent another payment if already paid
        if (currentOrder.status !== 'paid') {

          throw new Error(
            originalError +
            ` Current status: ${currentOrder.status}. ` +
            'Refresh Orders before trying again.'
          );

        }

        setMessage(
          `Order #${order.id} was already paid. ` +
          'Retrieving the existing receipt.'
        );

      }

      // Payment has been confirmed
      setNeedsRefresh(false);

      const completedOrder: SavedOrder = {
        ...order,
        status: 'paid',
      };

      // Remove paid order from Ready Orders
      setReadyOrders((current) =>
        current.filter(
          (item) => item.id !== order.id
        )
      );

      // Add paid order to Completed Orders
      setPaidOrders((current) => [

        completedOrder,

        ...current.filter(
          (item) => item.id !== order.id
        ),

      ]);

      // Retrieve the customer's receipt
      try {

        const result = await demoApi.receipt(
          authToken,
          order.id
        );

        setReceipt(result);

      } catch {

        setError(
          'Sale is complete, but the receipt could ' +
          'not be loaded. Use View Receipt below. ' +
          'Do not complete the payment again.'
        );

      }

    });

  }

  // Ask the employee to confirm payment
  function confirmSale(order: SavedOrder) {

    if (
      actionLock.current ||
      needsRefresh ||
      order.status !== 'ready'
    ) {
      return;
    }

    Alert.alert(
      'Complete Demo Sale',

      `Complete order #${order.id} for ` +
      `${money(order.total_cents)}?\n\n` +
      'This will deduct inventory. ' +
      'No real payment will be collected.',

      [
        {
          text: 'Cancel',
          style: 'cancel',
        },

        {
          text: 'Complete Sale',

          onPress: () => {
            void completeSale(order);
          },
        },
      ]
    );

  }

  // =====================================
  // CHECKOUT SCREEN
  // =====================================

  return (

    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
    >

      {/* BACK TO DASHBOARD */}

      <Pressable
        style={[
          styles.backButton,
          busy && styles.disabledButton,
        ]}
        disabled={busy}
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

      {/* SCREEN HEADING */}

      <Text style={styles.title}>
        Checkout
      </Text>

      <Text style={styles.subtitle}>
        All-in-One POS
      </Text>

      {/* DEMO PAYMENT WARNING */}

      <View style={styles.demoBanner}>

        <Text style={styles.demoText}>
          DEMO — NO REAL PAYMENT
        </Text>

        <Text style={styles.demoDescription}>
          Educational payment simulation only.
        </Text>

      </View>

      {/* REFRESH ORDERS BUTTON */}

      <Pressable
        style={[
          styles.button,
          busy && styles.disabledButton,
        ]}
        disabled={busy}
        onPress={refreshOrders}
      >

        <Text style={styles.buttonText}>
          Refresh Orders
        </Text>

      </Pressable>

      {/* LOADING INDICATOR */}

      {busy && (

        <ActivityIndicator
          size="large"
          color="#31D6B2"
          style={{ margin: 20 }}
        />

      )}

      {/* ERROR MESSAGES */}

      {error !== '' && (

        <Text style={styles.error}>
          {error}
        </Text>

      )}

      {/* SUCCESS MESSAGES */}

      {message !== '' && (

        <Text style={styles.message}>
          {message}
        </Text>

      )}

      {/* PAYMENT VERIFICATION WARNING */}

      {needsRefresh && (

        <Text style={styles.warning}>
          Refresh Orders to verify payment status
          before completing another sale.
        </Text>

      )}

      {/* =====================================
          CUSTOMER RECEIPT
          ===================================== */}

      {receipt && (

        <View style={styles.receiptCard}>

          <Text style={styles.receiptTitle}>
            All-in-One
          </Text>

          <Text style={styles.receiptSubtitle}>
            POS & Inventory Management
          </Text>

          <Text style={styles.receiptSubtitle}>
            Customer Receipt
          </Text>

          <Text style={styles.receiptDemo}>
            DEMO — NO REAL PAYMENT
          </Text>

          <View style={styles.divider} />

          <Text style={styles.receiptInfo}>
            Order #{receipt.order_id}
          </Text>

          <Text style={styles.receiptInfo}>
            Date: {receipt.date}
          </Text>

          <Text style={styles.paidStatus}>
            PAID — MOCK ONLY
          </Text>

          <View style={styles.divider} />

          {/* DISPLAY PURCHASED PRODUCTS */}

          {receipt.items.map((item, index) => (

            <View
              key={`${item.name}-${index}`}
              style={styles.receiptItem}
            >

              <View style={styles.itemInfo}>

                <Text style={styles.itemName}>
                  {item.name}
                </Text>

                <Text style={styles.itemDescription}>
                  {item.qty} ×{' '}
                  {money(item.unit_price_cents)}
                </Text>

              </View>

              <Text style={styles.itemPrice}>
                {money(
                  item.qty *
                  item.unit_price_cents
                )}
              </Text>

            </View>

          ))}

          <View style={styles.divider} />

          {/* RECEIPT TOTAL */}

          <View style={styles.totalRow}>

            <Text style={styles.totalLabel}>
              TOTAL
            </Text>

            <Text style={styles.totalPrice}>
              {money(receipt.total_cents)}
            </Text>

          </View>

          <Text style={styles.receiptSubtitle}>
            No real funds were collected.
          </Text>

          <Text style={styles.receiptSubtitle}>
            Thank you for your purchase!
          </Text>

          {/* CLOSE RECEIPT BUTTON */}

          <Pressable
            style={styles.button}
            onPress={() => setReceipt(null)}
          >

            <Text style={styles.buttonText}>
              Close Receipt
            </Text>

          </Pressable>

        </View>

      )}

      {/* =====================================
          READY ORDERS
          ===================================== */}

      <Text style={styles.sectionTitle}>
        Ready Orders ({readyOrders.length})
      </Text>

      {!busy &&
        readyOrders.length === 0 &&
        !error && (

          <Text style={styles.subtitle}>
            No orders are ready for checkout.
          </Text>

      )}

      {readyOrders.map((order) => (

        <View
          key={order.id}
          style={styles.card}
        >

          <Text style={styles.heading}>
            Order #{order.id}
          </Text>

          <Text style={styles.readyStatus}>
            READY
          </Text>

          <Text style={styles.price}>
            Total: {money(order.total_cents)}
          </Text>

          {/* COMPLETE PAYMENT BUTTON */}

          <Pressable
            style={[
              styles.paymentButton,

              (busy || needsRefresh) &&
                styles.disabledButton,
            ]}
            disabled={busy || needsRefresh}
            onPress={() => confirmSale(order)}
          >

            <Text style={styles.buttonText}>
              Complete Demo Sale
            </Text>

          </Pressable>

        </View>

      ))}

      {/* =====================================
          COMPLETED ORDERS
          ===================================== */}

      <Text style={styles.sectionTitle}>
        Completed Orders ({paidOrders.length})
      </Text>

      {!busy &&
        paidOrders.length === 0 &&
        !error && (

          <Text style={styles.subtitle}>
            No completed sales were found.
          </Text>

      )}

      {paidOrders.map((order) => (

        <View
          key={order.id}
          style={styles.card}
        >

          <Text style={styles.heading}>
            Order #{order.id}
          </Text>

          <Text style={styles.paidStatus}>
            PAID — MOCK ONLY
          </Text>

          <Text style={styles.price}>
            Total: {money(order.total_cents)}
          </Text>

          {/* VIEW EXISTING RECEIPT */}

          <Pressable
            style={[
              styles.button,
              busy && styles.disabledButton,
            ]}
            disabled={busy}
            onPress={() => {
              void showReceipt(order.id);
            }}
          >

            <Text style={styles.buttonText}>
              View Receipt
            </Text>

          </Pressable>

        </View>

      ))}

      <Text style={styles.footer}>
        All-in-One | Demo Checkout
      </Text>

    </ScrollView>

  );

}

// =====================================
// SCREEN STYLES
// =====================================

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
    fontSize: 34,
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },

  subtitle: {
    color: '#A6BECC',
    textAlign: 'center',
    marginVertical: 12,
  },

  demoBanner: {
    backgroundColor: '#FEF3C7',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },

  demoText: {
    color: '#92400E',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 16,
  },

  demoDescription: {
    color: '#92400E',
    textAlign: 'center',
    fontSize: 12,
    marginTop: 6,
  },

  sectionTitle: {
    color: 'white',
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 25,
    marginBottom: 15,
  },

  card: {
    backgroundColor: 'white',
    borderRadius: 14,
    padding: 20,
    marginBottom: 15,
  },

  heading: {
    color: '#0F2034',
    fontSize: 23,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  readyStatus: {
    color: '#15803D',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  paidStatus: {
    color: '#15803D',
    fontSize: 16,
    fontWeight: 'bold',
    marginVertical: 10,
  },

  price: {
    color: '#0E927D',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  button: {
    backgroundColor: '#0E927D',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },

  backButton: {
    backgroundColor: '#243B53',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },

  paymentButton: {
    backgroundColor: '#15803D',
    padding: 17,
    borderRadius: 8,
    alignItems: 'center',
  },

  buttonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: 'bold',
  },

  disabledButton: {
    opacity: 0.4,
  },

  receiptCard: {
    backgroundColor: 'white',
    padding: 22,
    borderRadius: 14,
    marginTop: 20,
  },

  receiptTitle: {
    color: '#0F2034',
    fontSize: 30,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  receiptSubtitle: {
    color: '#64748B',
    textAlign: 'center',
    marginVertical: 8,
  },

  receiptDemo: {
    color: '#B45309',
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 10,
  },

  receiptInfo: {
    color: '#243B53',
    fontSize: 14,
    marginVertical: 5,
  },

  receiptItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },

  itemInfo: {
    flex: 1,
  },

  itemName: {
    color: '#0F2034',
    fontSize: 17,
    fontWeight: 'bold',
  },

  itemDescription: {
    color: '#64748B',
    fontSize: 14,
    marginTop: 5,
  },

  itemPrice: {
    color: '#0F2034',
    fontSize: 16,
    fontWeight: 'bold',
  },

  divider: {
    borderBottomWidth: 1,
    borderBottomColor: '#CBD5E1',
    marginVertical: 12,
  },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 15,
  },

  totalLabel: {
    color: '#0F2034',
    fontSize: 20,
    fontWeight: 'bold',
  },

  totalPrice: {
    color: '#0E927D',
    fontSize: 28,
    fontWeight: 'bold',
  },

  error: {
    color: '#FCA5A5',
    textAlign: 'center',
    marginVertical: 15,
  },

  warning: {
    color: '#FCD34D',
    textAlign: 'center',
    marginVertical: 10,
  },

  message: {
    color: '#86EFAC',
    textAlign: 'center',
    marginVertical: 15,
  },

  footer: {
    color: '#A6BECC',
    textAlign: 'center',
    marginTop: 25,
  },

});
