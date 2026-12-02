
import { useEffect, useState, useRef } from 'react';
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
  ApiError,
  type DemoProduct,
  type SavedOrder,
} from '../lib/api';

import { useSession } from '../context/SessionContext';

// Shopping cart item
type CartItem = DemoProduct & {
  quantity: number;
};

// Convert cents to dollars
function money(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export default function MenuScreen() {

  // Employee session
  const { session } = useSession();

  // Menu products
  const [products, setProducts] =
    useState<DemoProduct[]>([]);

  // Shopping cart
  const [cart, setCart] =
    useState<CartItem[]>([]);

  // Menu loading and errors
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  // Order review
  const [reviewing, setReviewing] = useState(false);

  // Order submission
  const [sending, setSending] = useState(false);

  const [savedOrder, setSavedOrder] =
    useState<SavedOrder | null>(null);

  const [submitError, setSubmitError] =
    useState('');

  const [submissionUncertain, setSubmissionUncertain] =
    useState(false);

  // Prevent repeated submissions
  const submitLock = useRef(false);

  const token = session?.token;

  // Only servers and managers can use the POS
  const allowed =
    session?.user.role === 'server' ||
    session?.user.role === 'manager';

  // Load products from the backend
  useEffect(() => {

    if (!token || !allowed) {
      return;
    }

    let active = true;

    async function loadProducts() {

      if (!token) return;

      setLoading(true);
      setError('');

      try {

        const result = await demoApi.products(token);

        if (active) {
          setProducts(result);
        }

      } catch (err) {

        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load menu.'
          );
        }

      } finally {

        if (active) {
          setLoading(false);
        }

      }
    }

    loadProducts();

    return () => {
      active = false;
    };

  }, [token, allowed, retry]);

  // Protect the POS screen
  if (!session) {
    return <Redirect href="/" />;
  }

  if (!allowed) {
    return <Redirect href="/dashboard" />;
  }

  // Add a product to the cart
  function addToCart(product: DemoProduct) {

    if (submitLock.current) return;

    setCart((currentCart) => {

      const existingItem = currentCart.find(
        (item) => item.id === product.id
      );

      if (existingItem) {

        return currentCart.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: Math.min(
                  item.quantity + 1,
                  20
                ),
              }
            : item
        );

      }

      return [
        ...currentCart,
        {
          ...product,
          quantity: 1,
        },
      ];

    });

  }

  // Decrease the quantity
  function removeOne(productId: number) {

    if (submitLock.current) return;

    setCart((currentCart) =>

      currentCart

        .map((item) =>
          item.id === productId
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item
        )

        .filter((item) => item.quantity > 0)

    );

  }

  // Remove a product completely
  function removeItem(productId: number) {

    if (submitLock.current) return;

    setCart((currentCart) =>
      currentCart.filter(
        (item) => item.id !== productId
      )
    );

  }

  // Calculate total quantity
  const itemCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Calculate the subtotal
  const subtotal = cart.reduce(
    (total, item) =>
      total + item.price_cents * item.quantity,
    0
  );

  // Submit the customer order
  async function sendOrder() {

    // Prevent duplicate submissions
    if (
      submitLock.current ||
      sending ||
      submissionUncertain ||
      savedOrder
    ) {
      return;
    }

    if (!session) {
      setSubmitError('Please sign in again.');
      return;
    }

    if (cart.length === 0) {
      setSubmitError('Your shopping cart is empty.');
      return;
    }

    // Validate quantities
    if (
      cart.length > 30 ||
      cart.some(
        (item) =>
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          item.quantity > 20
      )
    ) {

      setSubmitError(
        'Use 1–20 units per product and no more than 30 different products.'
      );

      return;
    }

    // Lock submission immediately
    submitLock.current = true;

    setSending(true);
    setSubmitError('');

    // Prepare the products for the backend
    const items = cart.map((item) => ({
      productId: item.id,
      qty: item.quantity,
    }));

    // Stop waiting after 15 seconds
    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, 15000);

    try {

      // Send the order to the backend
      const result = await demoApi.createOrder(
        session.token,
        items,
        controller.signal
      );

      // Verify the backend response
      if (
        !Number.isInteger(result.id) ||
        result.id < 1 ||
        !Number.isInteger(result.total_cents) ||
        result.status !== 'submitted'
      ) {
        throw new Error('Unexpected order response.');
      }

      // Save the returned order information
      setSavedOrder(result);

      // Clear the shopping cart after success
      setCart([]);
      setReviewing(false);

    } catch (err) {

      // Handle orders rejected by the backend
      if (
        err instanceof ApiError &&
        [400, 401, 403].includes(err.status)
      ) {

        setSubmitError(err.message);

        // Allow corrections and another attempt
        submitLock.current = false;

      } else {

        // The backend may have saved the order
        // even if the phone lost its connection
        setSubmissionUncertain(true);

        setSubmitError(
          'Order confirmation was not received. ' +
          'Check Saved Orders before attempting another order.'
        );

      }

    } finally {

      clearTimeout(timeout);
      setSending(false);

    }

  }

  // Start a completely new order
  function startNewOrder() {

    setCart([]);
    setSavedOrder(null);
    setSubmitError('');
    setSubmissionUncertain(false);
    setReviewing(false);

    submitLock.current = false;

    // Reload current menu products
    setRetry((value) => value + 1);

  }

  // Clear the current shopping cart
  function clearOrder() {

    if (submitLock.current) return;

    Alert.alert(
      'Clear Order',
      'Remove every item from this order?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            setCart([]);
            setReviewing(false);
            setSubmitError('');
          },
        },
      ]
    );

  }

  // Navigate back to the dashboard
  function returnToDashboard() {

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/dashboard');
    }

  }

  // Handle leaving the menu
  function goBack() {

    if (sending) return;

    if (submissionUncertain) {

      Alert.alert(
        'Check Your Order',
        'This order may have been saved. Check Saved Orders before creating another order.',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Check Saved Orders',
            onPress: () => router.push('/order'),
          },
          {
            text: 'Leave Anyway',
            style: 'destructive',
            onPress: returnToDashboard,
          },
        ]
      );

      return;
    }

    if (cart.length === 0) {
      returnToDashboard();
      return;
    }

    Alert.alert(
      'Leave Current Order?',
      'Your unsubmitted cart will be cleared.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: () => {
            setCart([]);
            returnToDashboard();
          },
        },
      ]
    );

  }

  // =====================================
  // ORDER CONFIRMATION SCREEN
  // =====================================

  if (savedOrder) {

    return (

      <ScrollView
        style={styles.page}
        contentContainerStyle={
          styles.confirmationContent
        }
      >

        <Text style={styles.successIcon}>
          ✓
        </Text>

        <Text style={styles.title}>
          Order Submitted!
        </Text>

        <Text style={styles.subtitle}>
          Your order has been saved successfully.
        </Text>

        <View style={styles.card}>

          <Text style={styles.heading}>
            Order #{savedOrder.id}
          </Text>

          <Text style={styles.station}>
            Order Status
          </Text>

          <Text style={styles.successStatus}>
            {savedOrder.status.toUpperCase()}
          </Text>

          <View style={styles.totalRow}>

            <Text style={styles.totalLabel}>
              Confirmed Total
            </Text>

            <Text style={styles.totalPrice}>
              {money(savedOrder.total_cents)}
            </Text>

          </View>

          <Text style={styles.note}>
            Order saved to the database.
            Payment has not been processed.
          </Text>

          <Pressable
            style={styles.button}
            onPress={startNewOrder}
          >

            <Text style={styles.buttonText}>
              Start New Order
            </Text>

          </Pressable>

          <Pressable
            style={styles.button}
            onPress={() => router.push('/order')}
          >

            <Text style={styles.buttonText}>
              View Saved Orders
            </Text>

          </Pressable>

          <Pressable
            style={styles.secondaryButton}
            onPress={returnToDashboard}
          >

            <Text style={styles.buttonText}>
              Back to Dashboard
            </Text>

          </Pressable>

        </View>

        <Text style={styles.footer}>
          All-in-One | Order Confirmation
        </Text>

      </ScrollView>

    );

  }

  // =====================================
  // MAIN POS MENU AND SHOPPING CART
  // =====================================

  return (

    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
    >

      <Pressable
        style={[
          styles.backButton,
          sending && styles.disabledButton,
        ]}
        onPress={goBack}
        disabled={sending}
      >

        <Text style={styles.buttonText}>
          Back to Dashboard
        </Text>

      </Pressable>

      <Text style={styles.title}>
        All-in-One POS
      </Text>

      <Text style={styles.subtitle}>
        {reviewing
          ? 'Review Customer Order'
          : 'Select menu items'}
      </Text>

      {/* PRODUCT MENU */}

      {!reviewing && (

        <View>

          <Text style={styles.sectionTitle}>
            Menu
          </Text>

          {loading && (

            <ActivityIndicator
              size="large"
              color="#31D6B2"
              style={{ margin: 20 }}
            />

          )}

          {error !== '' && (

            <View style={styles.card}>

              <Text style={styles.error}>
                {error}
              </Text>

              <Pressable
                style={styles.button}
                onPress={() =>
                  setRetry((value) => value + 1)
                }
              >

                <Text style={styles.buttonText}>
                  Try Again
                </Text>

              </Pressable>

            </View>

          )}

          {!loading &&
            !error &&
            products.length === 0 && (

              <Text style={styles.subtitle}>
                No menu products were found.
              </Text>

          )}

          {!loading &&
            !error &&
            products.map((product) => (

              <View
                key={product.id}
                style={styles.productCard}
              >

                <View style={styles.productInfo}>

                  <Text style={styles.productName}>
                    {product.name}
                  </Text>

                  <Text style={styles.station}>
                    Station: {product.station}
                  </Text>

                  <Text style={styles.price}>
                    {money(product.price_cents)}
                  </Text>

                </View>

                <Pressable
                  style={styles.addButton}
                  onPress={() => addToCart(product)}
                >

                  <Text style={styles.buttonText}>
                    + Add
                  </Text>

                </Pressable>

              </View>

          ))}

        </View>

      )}

      {/* SHOPPING CART */}

      <View style={styles.card}>

        <Text style={styles.heading}>
          {reviewing
            ? 'Order Review'
            : 'Current Order'}
        </Text>

        <Text style={styles.station}>
          Total items: {itemCount}
        </Text>

        {cart.length === 0 && (

          <Text style={styles.emptyCart}>
            Your cart is empty.
          </Text>

        )}

        {cart.map((item) => (

          <View
            key={item.id}
            style={styles.cartItem}
          >

            <View style={styles.productInfo}>

              <Text style={styles.productName}>
                {item.name}
              </Text>

              <Text style={styles.station}>
                {money(item.price_cents)} each
              </Text>

              <Text style={styles.price}>
                {money(
                  item.price_cents * item.quantity
                )}
              </Text>

            </View>

            {reviewing ? (

              <Text style={styles.quantity}>
                Qty: {item.quantity}
              </Text>

            ) : (

              <View>

                <View style={styles.quantityRow}>

                  <Pressable
                    style={styles.quantityButton}
                    onPress={() =>
                      removeOne(item.id)
                    }
                  >

                    <Text style={styles.buttonText}>
                      -
                    </Text>

                  </Pressable>

                  <Text style={styles.quantity}>
                    {item.quantity}
                  </Text>

                  <Pressable
                    style={[
                      styles.quantityButton,
                      item.quantity >= 20 &&
                        styles.disabledButton,
                    ]}
                    disabled={item.quantity >= 20}
                    onPress={() => addToCart(item)}
                  >

                    <Text style={styles.buttonText}>
                      +
                    </Text>

                  </Pressable>

                </View>

                <Pressable
                  onPress={() =>
                    removeItem(item.id)
                  }
                >

                  <Text style={styles.removeText}>
                    Remove
                  </Text>

                </Pressable>

              </View>

            )}

          </View>

        ))}

        {/* ORDER SUBTOTAL */}

        <View style={styles.totalRow}>

          <Text style={styles.totalLabel}>
            Subtotal
          </Text>

          <Text style={styles.totalPrice}>
            {money(subtotal)}
          </Text>

        </View>

        <Text style={styles.note}>
          Taxes and discounts are not included.
        </Text>

        {/* REVIEW ORDER BUTTON */}

        <Pressable
          style={[
            styles.button,
            (
              cart.length === 0 ||
              sending ||
              submissionUncertain
            ) && styles.disabledButton,
          ]}
          disabled={
            cart.length === 0 ||
            sending ||
            submissionUncertain
          }
          onPress={() => {

            setSubmitError('');
            setReviewing(!reviewing);

          }}
        >

          <Text style={styles.buttonText}>
            {reviewing
              ? 'Continue Editing'
              : 'Review Order'}
          </Text>

        </Pressable>

        {/* CLEAR ORDER BUTTON */}

        <Pressable
          style={[
            styles.clearButton,
            (
              cart.length === 0 ||
              sending ||
              submissionUncertain
            ) && styles.disabledButton,
          ]}
          disabled={
            cart.length === 0 ||
            sending ||
            submissionUncertain
          }
          onPress={clearOrder}
        >

          <Text style={styles.buttonText}>
            Clear Order
          </Text>

        </Pressable>

        {/* SEND ORDER SECTION */}

        {reviewing && (

          <View>

            {submitError !== '' && (

              <Text style={styles.submitError}>
                {submitError}
              </Text>

            )}

            {sending && (

              <ActivityIndicator
                size="large"
                color="#0E927D"
                style={{ marginTop: 20 }}
              />

            )}

            {/* SEND ORDER BUTTON */}

            <Pressable
              style={[
                styles.sendButton,
                (
                  sending ||
                  submissionUncertain ||
                  cart.length === 0
                ) && styles.disabledButton,
              ]}
              disabled={
                sending ||
                submissionUncertain ||
                cart.length === 0
              }
              onPress={sendOrder}
            >

              <Text style={styles.buttonText}>
                {sending
                  ? 'Sending Order...'
                  : 'Send Order'}
              </Text>

            </Pressable>

            {submissionUncertain && (

              <Pressable
                style={styles.secondaryButton}
                onPress={() => router.push('/order')}
              >

                <Text style={styles.buttonText}>
                  Check Saved Orders
                </Text>

              </Pressable>

            )}

            <Text style={styles.note}>
              This submits the order only.
              No payment will be processed.
            </Text>

          </View>

        )}

      </View>

      <Text style={styles.footer}>
        All-in-One | POS Version 0.4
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

  confirmationContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingVertical: 65,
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
    marginTop: 8,
    marginBottom: 25,
  },

  sectionTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  productCard: {
    backgroundColor: 'white',
    padding: 18,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },

  productInfo: {
    flex: 1,
  },

  productName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F2034',
  },

  station: {
    color: '#64748B',
    fontSize: 14,
    marginTop: 5,
    marginBottom: 6,
  },

  price: {
    color: '#0E927D',
    fontSize: 17,
    fontWeight: 'bold',
  },

  addButton: {
    backgroundColor: '#0E927D',
    borderRadius: 8,
    padding: 12,
  },

  card: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 18,
    marginTop: 15,
  },

  heading: {
    color: '#0F2034',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  emptyCart: {
    color: '#64748B',
    textAlign: 'center',
    padding: 20,
  },

  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },

  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  quantityButton: {
    backgroundColor: '#243B53',
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  quantity: {
    color: '#0F2034',
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 12,
  },

  removeText: {
    color: '#B91C1C',
    textAlign: 'right',
    marginTop: 10,
    fontWeight: '600',
  },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 25,
    marginBottom: 8,
  },

  totalLabel: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F2034',
  },

  totalPrice: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#0E927D',
  },

  button: {
    backgroundColor: '#0E927D',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },

  buttonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: 'bold',
  },

  backButton: {
    backgroundColor: '#243B53',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },

  secondaryButton: {
    backgroundColor: '#243B53',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },

  clearButton: {
    backgroundColor: '#B91C1C',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },

  sendButton: {
    backgroundColor: '#15803D',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },

  disabledButton: {
    opacity: 0.4,
  },

  error: {
    color: '#DC2626',
    textAlign: 'center',
    marginBottom: 10,
  },

  submitError: {
    color: '#DC2626',
    textAlign: 'center',
    fontWeight: '600',
    marginTop: 20,
  },

  successIcon: {
    color: '#31D6B2',
    fontSize: 75,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
  },

  successStatus: {
    color: '#15803D',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 5,
  },

  note: {
    color: '#64748B',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 12,
  },

  footer: {
    color: '#A6BECC',
    textAlign: 'center',
    marginTop: 30,
  },

});
