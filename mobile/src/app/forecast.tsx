
import {
  useCallback,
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
  type ForecastItem,
} from '../lib/api';

import { useSession } from '../context/SessionContext';

// Available forecasting periods
const dayOptions = [3, 7, 14, 30];

export default function ForecastScreen() {

  // Get the employee session
  const { session } = useSession();

  const token = session?.token;

  // Restrict access to management
  const allowed =
    session?.user.role === 'manager' ||
    session?.user.role === 'admin';

  // Store forecast results
  const [forecast, setForecast] =
    useState<ForecastItem[]>([]);

  // Default forecast period
  const [coverDays, setCoverDays] =
    useState(3);

  // Loading and errors
  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const [refresh, setRefresh] =
    useState(0);

  // Retrieve inventory predictions
  useFocusEffect(

    useCallback(() => {

      if (!token || !allowed) return;

      const authToken = token;

      let active = true;

      setLoading(true);
      setError('');

      async function loadForecast() {

        try {

          const result = await demoApi.forecast(
            authToken,
            coverDays
          );

          if (active) {
            setForecast(result);
          }

        } catch (err) {

          if (active) {

            setError(
              err instanceof Error
                ? err.message
                : 'Unable to load forecast.'
            );

          }

        } finally {

          if (active) {
            setLoading(false);
          }

        }

      }

      void loadForecast();

      return () => {
        active = false;
      };

    }, [token, allowed, coverDays, refresh])

  );

  // Require authentication
  if (!session) {
    return <Redirect href="/" />;
  }

  // Prevent unauthorized access
  if (!allowed) {
    return <Redirect href="/dashboard" />;
  }

  // Count items that need to be purchased
  const purchaseCount = forecast.filter(
    (item) =>
      item.recommendedOrderUnits > 0
  ).length;

  // Count items that already have enough stock
  const sufficientCount = forecast.filter(
    (item) =>
      item.recommendedOrderUnits === 0
  ).length;

  return (

    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
    >

      {/* BACK BUTTON */}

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
          Back to Dashboard
        </Text>

      </Pressable>

      {/* PAGE HEADING */}

      <Text style={styles.title}>
        Inventory Forecast
      </Text>

      <Text style={styles.subtitle}>
        Manager Portal
      </Text>

      {/* FORECAST EXPLANATION */}

      <View style={styles.infoCard}>

        <Text style={styles.infoHeading}>
          Historical Sales Forecast
        </Text>

        <Text style={styles.infoText}>
          Uses ingredient usage from completed
          sales during the last 7 days.
        </Text>

        <Text style={styles.infoText}>
          Simple historical average;
          results are estimates.
        </Text>

      </View>

      {/* FORECAST PERIOD */}

      <Text style={styles.sectionTitle}>
        Days of Stock Needed
      </Text>

      <View style={styles.dayRow}>

        {dayOptions.map((days) => (

          <Pressable
            key={days}
            style={[
              styles.dayButton,
              coverDays === days &&
                styles.selectedDay,
              loading &&
                styles.disabledButton,
            ]}
            disabled={loading}
            onPress={() => {
              setCoverDays(days);
            }}
          >

            <Text style={styles.dayText}>
              {days}
            </Text>

            <Text style={styles.dayLabel}>
              Days
            </Text>

          </Pressable>

        ))}

      </View>

      <Text style={styles.subtitle}>
        Planning for the next {coverDays} days
      </Text>

      {/* REFRESH BUTTON */}

      <Pressable
        style={[
          styles.button,
          loading && styles.disabledButton,
        ]}
        disabled={loading}
        onPress={() =>
          setRefresh((value) => value + 1)
        }
      >

        <Text style={styles.buttonText}>
          Refresh Forecast
        </Text>

      </Pressable>

      {/* LOADING INDICATOR */}

      {loading && (

        <ActivityIndicator
          size="large"
          color="#31D6B2"
          style={{ margin: 25 }}
        />

      )}

      {/* ERROR MESSAGE */}

      {error !== '' && (

        <Text style={styles.error}>
          {error}
        </Text>

      )}

      {/* FORECAST RESULTS */}

      {!loading && !error && (

        <>

          {/* SUMMARY COUNTERS */}

          <View style={styles.summaryRow}>

            <View style={styles.summaryCard}>

              <Text style={styles.warningNumber}>
                {purchaseCount}
              </Text>

              <Text style={styles.summaryLabel}>
                Items to Purchase
              </Text>

            </View>

            <View style={styles.summaryCard}>

              <Text style={styles.successNumber}>
                {sufficientCount}
              </Text>

              <Text style={styles.summaryLabel}>
                Sufficient Stock
              </Text>

            </View>

          </View>

          {/* INVENTORY FORECAST CARDS */}

          <Text style={styles.sectionTitle}>
            Recommended Purchases
          </Text>

          {forecast.length === 0 && (

            <Text style={styles.subtitle}>
              No inventory forecast is available.
            </Text>

          )}

          {forecast.map((item) => {

            // Use the backend's recommendation
            const recommended =
              item.recommendedOrderUnits;

            const needsPurchase =
              recommended > 0;

            // Recover whole-unit historical usage
            // from the rounded daily average
            const recentUsage = Math.round(
              item.avgDailyUsage *
              item.sales_observation_days
            );

            // Calculate a visual stock comparison
            const stockMaximum = Math.max(
              1,
              item.stock_on_hand,
              item.targetUnits
            );

            return (

              <View
                key={item.stock_item}
                style={styles.card}
              >

                <Text style={styles.itemName}>
                  {item.stock_item}
                </Text>

                <Text style={styles.itemText}>
                  Unit: {item.unit}
                </Text>

                <Text
                  style={[
                    styles.status,
                    needsPurchase
                      ? styles.warningStatus
                      : styles.successStatus,
                  ]}
                >

                  {needsPurchase
                    ? 'PURCHASE RECOMMENDED'
                    : 'SUFFICIENT STOCK'}

                </Text>

                {/* HISTORICAL USAGE */}

                <View style={styles.detailRow}>

                  <Text style={styles.detailLabel}>
                    Used in last{' '}
                    {item.sales_observation_days} days
                  </Text>

                  <Text style={styles.detailValue}>
                    {recentUsage}
                  </Text>

                </View>

                <View style={styles.detailRow}>

                  <Text style={styles.detailLabel}>
                    Average daily usage
                  </Text>

                  <Text style={styles.detailValue}>
                    {item.avgDailyUsage.toFixed(2)}
                  </Text>

                </View>

                <View style={styles.detailRow}>

                  <Text style={styles.detailLabel}>
                    Forecast period
                  </Text>

                  <Text style={styles.detailValue}>
                    {item.cover_days} days
                  </Text>

                </View>

                <View style={styles.divider} />

                {/* CURRENT STOCK */}

                <View style={styles.detailRow}>

                  <Text style={styles.detailLabel}>
                    Current stock
                  </Text>

                  <Text style={styles.detailValue}>
                    {item.stock_on_hand}
                  </Text>

                </View>

                <View style={styles.barBackground}>

                  <View
                    style={[
                      styles.stockBar,
                      {
                        flex: item.stock_on_hand,
                      },
                    ]}
                  />

                  <View
                    style={{
                      flex:
                        stockMaximum -
                        item.stock_on_hand,
                    }}
                  />

                </View>

                {/* TARGET STOCK */}

                <View style={styles.detailRow}>

                  <Text style={styles.detailLabel}>
                    Target stock
                  </Text>

                  <Text style={styles.detailValue}>
                    {item.targetUnits}
                  </Text>

                </View>

                <View style={styles.barBackground}>

                  <View
                    style={[
                      styles.targetBar,
                      {
                        flex: item.targetUnits,
                      },
                    ]}
                  />

                  <View
                    style={{
                      flex:
                        stockMaximum -
                        item.targetUnits,
                    }}
                  />

                </View>

                {/* RECOMMENDED PURCHASE */}

                <View
                  style={[
                    styles.recommendationBox,
                    needsPurchase
                      ? styles.warningBox
                      : styles.successBox,
                  ]}
                >

                  <Text
                    style={styles.recommendationLabel}
                  >
                    Recommended Purchase
                  </Text>

                  <Text
                    style={[
                      styles.recommendationNumber,
                      needsPurchase
                        ? styles.warningStatus
                        : styles.successStatus,
                    ]}
                  >
                    {recommended}
                  </Text>

                  <Text style={styles.itemText}>
                    {item.unit}
                  </Text>

                </View>

                <Text style={styles.note}>

                  {needsPurchase
                    ? `Consider purchasing ${recommended} additional units.`
                    : 'Current stock meets the forecast target.'}

                </Text>

              </View>

            );

          })}

          {/* FORECAST FORMULA */}

          <View style={styles.card}>

            <Text style={styles.heading}>
              How Forecasting Works
            </Text>

            <Text style={styles.formulaText}>
              1. Average daily usage =
              last 7 days of usage divided by 7.
            </Text>

            <Text style={styles.formulaText}>
              2. Target stock =
              daily usage multiplied by forecast days,
              plus the reorder level, rounded up.
            </Text>

            <Text style={styles.formulaText}>
              3. Recommended purchase =
              target stock minus current stock,
              with a minimum of zero.
            </Text>

            <Text style={styles.note}>
              Recommendations do not automatically
              purchase or receive stock.
            </Text>

            <Text style={styles.note}>
              This is a historical-average estimate,
              not machine learning.
            </Text>

          </View>

        </>

      )}

      <Text style={styles.footer}>
        All-in-One | Inventory Forecasting
      </Text>

    </ScrollView>

  );

}

// SCREEN STYLES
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
    fontSize: 29,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  subtitle: {
    color: '#A6BECC',
    textAlign: 'center',
    marginVertical: 15,
  },

  infoCard: {
    backgroundColor: '#243B53',
    padding: 18,
    borderRadius: 12,
    marginBottom: 10,
  },

  infoHeading: {
    color: '#31D6B2',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  infoText: {
    color: 'white',
    fontSize: 14,
    lineHeight: 21,
    marginVertical: 3,
  },

  sectionTitle: {
    color: 'white',
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 25,
    marginBottom: 15,
  },

  dayRow: {
    flexDirection: 'row',
  },

  dayButton: {
    flex: 1,
    backgroundColor: '#243B53',
    borderRadius: 8,
    marginHorizontal: 3,
    paddingVertical: 15,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },

  selectedDay: {
    backgroundColor: '#0E927D',
    borderColor: '#31D6B2',
  },

  dayText: {
    color: 'white',
    fontSize: 22,
    fontWeight: 'bold',
  },

  dayLabel: {
    color: 'white',
    fontSize: 12,
  },

  summaryRow: {
    flexDirection: 'row',
    marginTop: 20,
  },

  summaryCard: {
    flex: 1,
    backgroundColor: '#243B53',
    padding: 20,
    borderRadius: 12,
    marginHorizontal: 4,
    alignItems: 'center',
  },

  warningNumber: {
    color: '#FCD34D',
    fontSize: 30,
    fontWeight: 'bold',
  },

  successNumber: {
    color: '#31D6B2',
    fontSize: 30,
    fontWeight: 'bold',
  },

  summaryLabel: {
    color: 'white',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 5,
  },

  card: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 14,
    marginBottom: 15,
  },

  itemName: {
    color: '#0F2034',
    fontSize: 23,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  itemText: {
    color: '#64748B',
    fontSize: 14,
    marginVertical: 4,
  },

  status: {
    fontSize: 13,
    fontWeight: 'bold',
    marginVertical: 12,
  },

  warningStatus: {
    color: '#B45309',
  },

  successStatus: {
    color: '#15803D',
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 8,
  },

  detailLabel: {
    color: '#64748B',
    fontSize: 14,
    flex: 1,
  },

  detailValue: {
    color: '#0F2034',
    fontSize: 18,
    fontWeight: 'bold',
  },

  divider: {
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    marginVertical: 12,
  },

  barBackground: {
    height: 12,
    backgroundColor: '#E2E8F0',
    borderRadius: 6,
    flexDirection: 'row',
    overflow: 'hidden',
    marginBottom: 10,
  },

  stockBar: {
    backgroundColor: '#0E927D',
  },

  targetBar: {
    backgroundColor: '#2563EB',
  },

  recommendationBox: {
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    marginTop: 15,
  },

  warningBox: {
    backgroundColor: '#FEF3C7',
  },

  successBox: {
    backgroundColor: '#DCFCE7',
  },

  recommendationLabel: {
    color: '#0F2034',
    fontSize: 15,
    fontWeight: 'bold',
  },

  recommendationNumber: {
    fontSize: 40,
    fontWeight: 'bold',
    marginVertical: 8,
  },

  heading: {
    color: '#0F2034',
    fontSize: 21,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  formulaText: {
    color: '#243B53',
    fontSize: 14,
    lineHeight: 22,
    marginVertical: 8,
  },

  note: {
    color: '#64748B',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 18,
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

  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 15,
  },

  disabledButton: {
    opacity: 0.5,
  },

  error: {
    color: '#FCA5A5',
    textAlign: 'center',
    marginVertical: 15,
  },

  footer: {
    color: '#A6BECC',
    textAlign: 'center',
    marginTop: 25,
  },

});
