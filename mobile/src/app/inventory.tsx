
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
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';

import {
  demoApi,
  ApiError,
  type StockItem,
  type AdjustmentReason,
} from '../lib/api';

import { useSession } from '../context/SessionContext';

const actionTitles: Record<AdjustmentReason, string> = {
  received: 'Receive Stock',
  waste: 'Record Waste',
  adjustment: 'Manual Adjustment',
};

export default function InventoryScreen() {

  // Get signed-in employee
  const { session } = useSession();

  const token = session?.token;

  // Only managers and administrators
  const allowed =
    session?.user.role === 'manager' ||
    session?.user.role === 'admin';

  // Inventory from the backend
  const [inventory, setInventory] =
    useState<StockItem[]>([]);

  // Selected stock item
  const [selectedId, setSelectedId] =
    useState<number | null>(null);

  // Adjustment form
  const [reason, setReason] =
    useState<AdjustmentReason>('received');

  const [amount, setAmount] = useState('');

  // Loading and error messages
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Require current stock information
  const [fresh, setFresh] = useState(false);

  // Handle uncertain inventory updates
  const [uncertain, setUncertain] = useState(false);

  // Prevent repeated button presses
  const actionLock = useRef(false);

  // Retrieve inventory from SQLite
  const loadInventory = useCallback(async () => {

    if (!token || !allowed) return;

    const result = await demoApi.inventory(token);

    setInventory(result);

    setSelectedId((currentId) => {
      if (result.some(item => item.id === currentId)) {
        return currentId;
      }

      return result[0]?.id ?? null;
    });

    setFresh(true);

  }, [token, allowed]);

  // Refresh the inventory list
  const refreshInventory = useCallback(async () => {

    if (!token || !allowed || actionLock.current) {
      return;
    }

    actionLock.current = true;

    setBusy(true);
    setError('');
    setFresh(false);

    try {

      await loadInventory();

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load inventory.'
      );

    } finally {

      actionLock.current = false;
      setBusy(false);

    }

  }, [token, allowed, loadInventory]);

  // Load inventory when the screen opens
  useEffect(() => {

    void refreshInventory();

  }, [refreshInventory]);

  // Require authentication
  if (!session) {
    return <Redirect href="/" />;
  }

  // Prevent unauthorized access
  if (!allowed) {
    return <Redirect href="/dashboard" />;
  }

  // Find selected stock item
  const selectedItem = inventory.find(
    (item) => item.id === selectedId
  );

  // Count inventory alerts
  const lowStockCount = inventory.filter(
    (item) => item.qty <= item.reorder_level
  ).length;

  const outOfStockCount = inventory.filter(
    (item) => item.qty === 0
  ).length;

  // Change inventory action
  function chooseAction(newReason: AdjustmentReason) {

    setReason(newReason);
    setAmount('');
    setError('');
    setMessage('');

  }

  // Save the adjustment to SQLite through the API
  async function saveAdjustment(
    stockItemId: number,
    itemName: string,
    delta: number,
    adjustmentReason: AdjustmentReason
  ) {

    if (
      !token ||
      actionLock.current ||
      uncertain ||
      !fresh
    ) {
      return;
    }

    actionLock.current = true;

    setBusy(true);
    setError('');
    setMessage('');
    setFresh(false);

    try {

      const result = await demoApi.adjustInventory(
        token,
        {
          stockItemId,
          delta,
          reason: adjustmentReason,
        }
      );

      // Check backend response
      if (
        result.stockItemId !== stockItemId ||
        !Number.isSafeInteger(result.quantity) ||
        result.quantity < 0
      ) {
        throw new Error('Unexpected inventory response.');
      }

      // Update the displayed stock immediately
      setInventory((current) =>
        current.map((item) =>
          item.id === result.stockItemId
            ? {
                ...item,
                qty: result.quantity,
                low_stock:
                  result.quantity <= item.reorder_level
                    ? 1
                    : 0,
              }
            : item
        )
      );

      setAmount('');

      setMessage(
        `${itemName} updated successfully. ` +
        `New quantity: ${result.quantity}.`
      );

      // Reload the latest stock quantities
      try {

        await loadInventory();

      } catch {

        setError(
          'Adjustment saved, but inventory could not ' +
          'be refreshed. Press Refresh Inventory.'
        );

      }

    } catch (err) {

      // A definite rejection from the backend
      if (
        err instanceof ApiError &&
        [400, 401, 403, 404, 409].includes(err.status)
      ) {

        setError(err.message);

      } else {

        // The update may have been saved before
        // the network connection was interrupted
        setUncertain(true);

        setError(
          'Adjustment confirmation was not received. ' +
          'Refresh inventory and verify stock movement ' +
          'records before submitting again.'
        );

      }

    } finally {

      actionLock.current = false;
      setBusy(false);

    }

  }

  // Validate and confirm an inventory adjustment
  function confirmAdjustment() {

    if (
      busy ||
      actionLock.current ||
      uncertain ||
      !fresh
    ) {
      return;
    }

    if (!selectedItem) {
      setError('Please select an inventory item.');
      return;
    }

    const input = amount.trim();

    // Require a whole number
    if (!/^[+-]?\d+$/.test(input)) {

      setError(
        'Please enter a valid whole number.'
      );

      return;

    }

    const enteredAmount = Number(input);

    if (
      !Number.isSafeInteger(enteredAmount) ||
      enteredAmount === 0 ||
      Math.abs(enteredAmount) > 100000
    ) {

      setError(
        'Enter a non-zero amount between 1 and 100,000.'
      );

      return;

    }

    // Receive and waste forms use positive input
    if (
      reason !== 'adjustment' &&
      enteredAmount < 0
    ) {

      setError(
        'Enter a positive amount for receiving or waste.'
      );

      return;

    }

    // Waste is automatically converted to a negative amount
    const delta =
      reason === 'waste'
        ? -enteredAmount
        : enteredAmount;

    const newQuantity = selectedItem.qty + delta;

    // Prevent negative inventory
    if (newQuantity < 0) {

      setError(
        'Not enough inventory. This adjustment ' +
        'would make the quantity negative.'
      );

      return;

    }

    const stockItemId = selectedItem.id;
    const itemName = selectedItem.name;
    const adjustmentReason = reason;

    setError('');

    Alert.alert(

      actionTitles[reason],

      `Item: ${itemName}\n` +
      `Current quantity: ${selectedItem.qty}\n` +
      `Change: ${delta > 0 ? '+' : ''}${delta}\n` +
      `Estimated new quantity: ${newQuantity}\n\n` +
      'Save this inventory change?',

      [
        {
          text: 'Cancel',
          style: 'cancel',
        },

        {
          text: 'Confirm',
          onPress: () => {
            void saveAdjustment(
              stockItemId,
              itemName,
              delta,
              adjustmentReason
            );
          },
        },
      ]

    );

  }

  // Prevent changes until inventory is current
  const controlsDisabled =
    busy || uncertain || !fresh;

  return (

    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >

      {/* BACK TO DASHBOARD */}

      <Pressable
        style={[
          styles.backButton,
          (busy || uncertain) && styles.disabledButton,
        ]}
        disabled={busy || uncertain}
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
        Inventory Management
      </Text>

      <Text style={styles.subtitle}>
        Manager Portal
      </Text>

      {/* INVENTORY SUMMARY */}

      <View style={styles.summaryRow}>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryNumber}>
            {inventory.length}
          </Text>
          <Text style={styles.summaryLabel}>
            Stock Items
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.warningNumber}>
            {lowStockCount}
          </Text>
          <Text style={styles.summaryLabel}>
            Low Stock
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.dangerNumber}>
            {outOfStockCount}
          </Text>
          <Text style={styles.summaryLabel}>
            Out of Stock
          </Text>
        </View>

      </View>

      {/* REFRESH BUTTON */}

      <Pressable
        style={[
          styles.button,
          busy && styles.disabledButton,
        ]}
        disabled={busy}
        onPress={() => {
          void refreshInventory();
        }}
      >
        <Text style={styles.buttonText}>
          Refresh Inventory
        </Text>
      </Pressable>

      {busy && (
        <ActivityIndicator
          size="large"
          color="#31D6B2"
          style={{ margin: 20 }}
        />
      )}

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

      {!fresh && !busy && (
        <Text style={styles.warning}>
          Refresh inventory before making changes.
        </Text>
      )}

      {/* UNCERTAIN ADJUSTMENT WARNING */}

      {uncertain && (
        <View style={styles.card}>

          <Text style={styles.heading}>
            Verify Previous Adjustment
          </Text>

          <Text style={styles.itemText}>
            The previous adjustment might already
            have been saved. Check the current stock
            and stock movement records in SQLite.
            Do not repeat the adjustment blindly.
          </Text>

          <Pressable
            style={[
              styles.button,
              (!fresh || busy) &&
                styles.disabledButton,
            ]}
            disabled={!fresh || busy}
            onPress={() => {
              Alert.alert(
                'Verification Required',
                'Have you checked the previous stock movement?',
                [
                  {
                    text: 'Not Yet',
                    style: 'cancel',
                  },
                  {
                    text: 'Verified',
                    onPress: () => {
                      setUncertain(false);
                      setAmount('');
                      setError('');
                      setMessage(
                        'Inventory verified. ' +
                        'You may enter a new adjustment.'
                      );
                    },
                  },
                ]
              );
            }}
          >
            <Text style={styles.buttonText}>
              I Have Verified the Adjustment
            </Text>
          </Pressable>

        </View>
      )}

      {/* INVENTORY LIST */}

      <Text style={styles.sectionTitle}>
        Current Inventory
      </Text>

      {!busy &&
        fresh &&
        inventory.length === 0 && (
          <Text style={styles.subtitle}>
            No inventory items were found.
          </Text>
        )}

      {inventory.map((item) => {

        const isLow =
          item.qty <= item.reorder_level;

        const isSelected =
          selectedId === item.id;

        return (

          <Pressable
            key={item.id}
            disabled={controlsDisabled}
            style={[
              styles.stockCard,
              isSelected && styles.selectedCard,
            ]}
            onPress={() => {
              setSelectedId(item.id);
              setAmount('');
              setError('');
              setMessage('');
            }}
          >

            <View style={styles.stockRow}>

              <View style={styles.stockInfo}>

                <Text style={styles.itemName}>
                  {item.name}
                </Text>

                <Text style={styles.itemText}>
                  Unit: {item.unit}
                </Text>

                <Text style={styles.itemText}>
                  Reorder level: {item.reorder_level}
                </Text>

              </View>

              <Text
                style={[
                  styles.stockQuantity,
                  isLow && styles.lowQuantity,
                ]}
              >
                {item.qty}
              </Text>

            </View>

            <Text
              style={[
                styles.stockStatus,
                item.qty === 0
                  ? styles.outOfStock
                  : isLow
                    ? styles.lowStock
                    : styles.inStock,
              ]}
            >
              {item.qty === 0
                ? 'OUT OF STOCK'
                : isLow
                  ? 'LOW STOCK'
                  : 'IN STOCK'}
            </Text>

            <Text style={styles.selectionText}>
              {isSelected
                ? 'Selected for adjustment'
                : 'Tap to select this item'}
            </Text>

          </Pressable>

        );

      })}

      {/* INVENTORY ADJUSTMENT FORM */}

      <View style={styles.card}>

        <Text style={styles.heading}>
          Adjust Inventory
        </Text>

        <Text style={styles.itemText}>
          Select an inventory item above.
        </Text>

        <Text style={styles.formLabel}>
          Selected Item
        </Text>

        <View style={styles.selectedItemBox}>

          <Text style={styles.itemName}>
            {selectedItem?.name ??
              'No item selected'}
          </Text>

          <Text style={styles.itemText}>
            Current quantity: {selectedItem?.qty ?? 0}
          </Text>

        </View>

        {/* RECEIVE STOCK */}

        <Pressable
          style={[
            styles.receiveButton,
            reason === 'received' &&
              styles.activeAction,
            controlsDisabled &&
              styles.disabledButton,
          ]}
          disabled={controlsDisabled}
          onPress={() => chooseAction('received')}
        >
          <Text style={styles.buttonText}>
            {reason === 'received' ? '✓ ' : ''}
            Receive Stock
          </Text>
        </Pressable>

        {/* RECORD WASTE */}

        <Pressable
          style={[
            styles.wasteButton,
            reason === 'waste' &&
              styles.activeAction,
            controlsDisabled &&
              styles.disabledButton,
          ]}
          disabled={controlsDisabled}
          onPress={() => chooseAction('waste')}
        >
          <Text style={styles.buttonText}>
            {reason === 'waste' ? '✓ ' : ''}
            Record Waste
          </Text>
        </Pressable>

        {/* MANUAL ADJUSTMENT */}

        <Pressable
          style={[
            styles.adjustButton,
            reason === 'adjustment' &&
              styles.activeAction,
            controlsDisabled &&
              styles.disabledButton,
          ]}
          disabled={controlsDisabled}
          onPress={() => chooseAction('adjustment')}
        >
          <Text style={styles.buttonText}>
            {reason === 'adjustment' ? '✓ ' : ''}
            Manual Adjustment
          </Text>
        </Pressable>

        <Text style={styles.formLabel}>
          {actionTitles[reason]} Amount
        </Text>

        <TextInput
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          editable={!controlsDisabled}
          keyboardType={
            reason === 'adjustment'
              ? 'default'
              : 'number-pad'
          }
          placeholder={
            reason === 'adjustment'
              ? 'Example: +5 or -2'
              : 'Enter quantity'
          }
          placeholderTextColor="#64748B"
          autoCorrect={false}
          autoCapitalize="none"
        />

        <Text style={styles.note}>

          {reason === 'received'
            ? 'Enter the number of units received.'
            : reason === 'waste'
              ? 'Enter a positive amount. Waste will be subtracted automatically.'
              : 'Enter a positive amount to add stock or a negative amount to remove stock.'}

        </Text>

        {/* SAVE ADJUSTMENT */}

        <Pressable
          style={[
            styles.button,
            (
              controlsDisabled ||
              !selectedItem ||
              amount.trim() === ''
            ) && styles.disabledButton,
          ]}
          disabled={
            controlsDisabled ||
            !selectedItem ||
            amount.trim() === ''
          }
          onPress={confirmAdjustment}
        >
          <Text style={styles.buttonText}>
            {busy
              ? 'Please Wait...'
              : 'Save Inventory Change'}
          </Text>
        </Pressable>

        <Text style={styles.note}>
          Inventory changes are permanently recorded
          in the backend database.
        </Text>

      </View>

      <Text style={styles.footer}>
        All-in-One | Inventory Management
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
    paddingBottom: 70,
  },

  title: {
    color: 'white',
    fontSize: 29,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  subtitle: {
    color: '#A6BECC',
    textAlign: 'center',
    marginVertical: 15,
  },

  summaryRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },

  summaryCard: {
    flex: 1,
    backgroundColor: '#243B53',
    borderRadius: 10,
    padding: 12,
    marginHorizontal: 3,
    alignItems: 'center',
  },

  summaryNumber: {
    color: '#31D6B2',
    fontSize: 28,
    fontWeight: 'bold',
  },

  warningNumber: {
    color: '#FCD34D',
    fontSize: 28,
    fontWeight: 'bold',
  },

  dangerNumber: {
    color: '#FCA5A5',
    fontSize: 28,
    fontWeight: 'bold',
  },

  summaryLabel: {
    color: 'white',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 5,
  },

  sectionTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 25,
    marginBottom: 15,
  },

  card: {
    backgroundColor: 'white',
    borderRadius: 14,
    padding: 20,
    marginTop: 20,
  },

  stockCard: {
    backgroundColor: 'white',
    padding: 18,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    marginBottom: 12,
  },

  selectedCard: {
    borderColor: '#0E927D',
    backgroundColor: '#ECFDF5',
  },

  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  stockInfo: {
    flex: 1,
  },

  heading: {
    color: '#0F2034',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  itemName: {
    color: '#0F2034',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  itemText: {
    color: '#64748B',
    fontSize: 14,
    marginVertical: 3,
  },

  stockQuantity: {
    color: '#0E927D',
    fontSize: 32,
    fontWeight: 'bold',
    marginLeft: 10,
  },

  lowQuantity: {
    color: '#B45309',
  },

  stockStatus: {
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 10,
  },

  inStock: {
    color: '#15803D',
  },

  lowStock: {
    color: '#B45309',
  },

  outOfStock: {
    color: '#B91C1C',
  },

  selectionText: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 10,
  },

  formLabel: {
    color: '#0F2034',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },

  selectedItemBox: {
    backgroundColor: '#F1F5F9',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },

  input: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    padding: 15,
    color: '#0F2034',
    fontSize: 18,
  },

  button: {
    backgroundColor: '#0E927D',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },

  backButton: {
    backgroundColor: '#243B53',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },

  receiveButton: {
    backgroundColor: '#15803D',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },

  wasteButton: {
    backgroundColor: '#B91C1C',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },

  adjustButton: {
    backgroundColor: '#243B53',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },

  activeAction: {
    borderColor: '#31D6B2',
  },

  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 15,
    textAlign: 'center',
  },

  disabledButton: {
    opacity: 0.4,
  },

  error: {
    color: '#FCA5A5',
    textAlign: 'center',
    marginVertical: 15,
  },

  message: {
    color: '#86EFAC',
    textAlign: 'center',
    marginVertical: 15,
  },

  warning: {
    color: '#FCD34D',
    textAlign: 'center',
    marginVertical: 10,
  },

  note: {
    color: '#64748B',
    textAlign: 'center',
    fontSize: 12,
    marginTop: 12,
  },

  footer: {
    color: '#A6BECC',
    textAlign: 'center',
    marginTop: 25,
  },

});
