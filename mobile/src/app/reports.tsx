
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
  type SalesReport,
} from '../lib/api';

import { useSession } from '../context/SessionContext';

// Convert cents into dollars
function money(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export default function ReportsScreen() {

  // Get the signed-in employee
  const { session } = useSession();

  const token = session?.token;

  // Only managers and administrators
  const allowed =
    session?.user.role === 'manager' ||
    session?.user.role === 'admin';

  // Store the sales report
  const [report, setReport] =
    useState<SalesReport | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const [refresh, setRefresh] =
    useState(0);

  // Retrieve reports when the screen opens
  useFocusEffect(

    useCallback(() => {

      if (!token || !allowed) return;

      const authToken = token;

      let active = true;

      setLoading(true);
      setError('');

      async function loadReport() {

        try {

          const result = await demoApi.report(
            authToken
          );

          if (active) {
            setReport(result);
          }

        } catch (err) {

          if (active) {

            setError(
              err instanceof Error
                ? err.message
                : 'Unable to load sales report.'
            );

          }

        } finally {

          if (active) {
            setLoading(false);
          }

        }

      }

      void loadReport();

      return () => {
        active = false;
      };

    }, [token, allowed, refresh])

  );

  // Require authentication
  if (!session) {
    return <Redirect href="/" />;
  }

  // Restrict employee access
  if (!allowed) {
    return <Redirect href="/dashboard" />;
  }

  // Daily sales returned by the backend
  const dailySales =
    report?.summary ?? [];

  // Product sales returned by the backend
  const productSales =
    report?.byProduct ?? [];

  // Calculate total revenue
  const totalSales = dailySales.reduce(
    (total, day) =>
      total + day.sales_cents,
    0
  );

  // Calculate completed orders
  const totalOrders = dailySales.reduce(
    (total, day) =>
      total + day.order_count,
    0
  );

  // Calculate total products sold
  const totalProducts = productSales.reduce(
    (total, product) =>
      total + product.units_sold,
    0
  );

  // Calculate average order value
  const averageOrder =
    totalOrders > 0
      ? totalSales / totalOrders
      : 0;

  // Find the highest-selling product quantity
  const maxProductUnits = Math.max(
    1,
    ...productSales.map(
      (product) => product.units_sold
    )
  );

  // Find the highest daily sales amount
  const maxDailySales = Math.max(
    1,
    ...dailySales.map(
      (day) => day.sales_cents
    )
  );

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
        Sales Reports
      </Text>

      <Text style={styles.subtitle}>
        Manager Portal
      </Text>

      <View style={styles.demoBanner}>

        <Text style={styles.demoText}>
          DEMO SALES ONLY
        </Text>

        <Text style={styles.demoText}>
          All completed sales in the database
        </Text>

      </View>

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
          Refresh Sales Report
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

      {/* DISPLAY THE REPORT */}

      {!loading && !error && report && (

        <>

          {/* TOTAL SALES */}

          <View style={styles.revenueCard}>

            <Text style={styles.revenueLabel}>
              Total Demo Sales
            </Text>

            <Text style={styles.revenueAmount}>
              {money(totalSales)}
            </Text>

          </View>

          {/* SALES SUMMARY */}

          <View style={styles.summaryRow}>

            <View style={styles.summaryCard}>

              <Text style={styles.summaryNumber}>
                {totalOrders}
              </Text>

              <Text style={styles.summaryLabel}>
                Completed Orders
              </Text>

            </View>

            <View style={styles.summaryCard}>

              <Text style={styles.summaryNumber}>
                {totalProducts}
              </Text>

              <Text style={styles.summaryLabel}>
                Products Sold
              </Text>

            </View>

          </View>

          <View style={styles.card}>

            <Text style={styles.heading}>
              Average Order Value
            </Text>

            <Text style={styles.price}>
              {money(averageOrder)}
            </Text>

          </View>

          {/* PRODUCT SALES */}

          <Text style={styles.sectionTitle}>
            Products Sold
          </Text>

          <View style={styles.card}>

            {productSales.length === 0 && (

              <Text style={styles.itemText}>
                No completed product sales yet.
              </Text>

            )}

            {productSales.map((product) => (

              <View
                key={product.name}
                style={styles.productRow}
              >

                <View style={styles.row}>

                  <Text style={styles.productName}>
                    {product.name}
                  </Text>

                  <Text style={styles.units}>
                    {product.units_sold} sold
                  </Text>

                </View>

                {/* Product sales bar chart */}

                <View style={styles.barBackground}>

                  <View
                    style={[
                      styles.barFill,
                      {
                        flex: product.units_sold,
                      },
                    ]}
                  />

                  <View
                    style={{
                      flex:
                        maxProductUnits -
                        product.units_sold,
                    }}
                  />

                </View>

                <Text style={styles.itemText}>
                  Sales: {money(product.sales_cents)}
                </Text>

              </View>

            ))}

          </View>

          {/* DAILY SALES */}

          <Text style={styles.sectionTitle}>
            Daily Sales
          </Text>

          <Text style={styles.subtitle}>
            Dates are grouped using UTC.
          </Text>

          <View style={styles.card}>

            {dailySales.length === 0 && (

              <Text style={styles.itemText}>
                No completed sales have been recorded.
              </Text>

            )}

            {dailySales.map((day) => (

              <View
                key={day.day}
                style={styles.productRow}
              >

                <View style={styles.row}>

                  <Text style={styles.productName}>
                    {day.day}
                  </Text>

                  <Text style={styles.price}>
                    {money(day.sales_cents)}
                  </Text>

                </View>

                <View style={styles.barBackground}>

                  <View
                    style={[
                      styles.dailyBar,
                      {
                        flex: day.sales_cents,
                      },
                    ]}
                  />

                  <View
                    style={{
                      flex:
                        maxDailySales -
                        day.sales_cents,
                    }}
                  />

                </View>

                <Text style={styles.itemText}>
                  Completed orders: {day.order_count}
                </Text>

              </View>

            ))}

          </View>

          {/* REPORT INFORMATION */}

          <View style={styles.card}>

            <Text style={styles.heading}>
              About This Report
            </Text>

            <Text style={styles.itemText}>
              Only paid orders are included.
            </Text>

            <Text style={styles.itemText}>
              {report.note}
            </Text>

            <Text style={styles.itemText}>
              No real payments were collected.
            </Text>

          </View>

        </>

      )}

      <Text style={styles.footer}>
        All-in-One | Sales Reporting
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
    fontSize: 32,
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
    marginBottom: 15,
  },

  demoText: {
    color: '#92400E',
    fontWeight: '600',
    textAlign: 'center',
    marginVertical: 3,
  },

  revenueCard: {
    backgroundColor: '#0E927D',
    padding: 25,
    borderRadius: 14,
    marginTop: 20,
    alignItems: 'center',
  },

  revenueLabel: {
    color: 'white',
    fontSize: 16,
    marginBottom: 10,
  },

  revenueAmount: {
    color: 'white',
    fontSize: 38,
    fontWeight: 'bold',
  },

  summaryRow: {
    flexDirection: 'row',
    marginTop: 15,
  },

  summaryCard: {
    flex: 1,
    backgroundColor: '#243B53',
    padding: 20,
    borderRadius: 12,
    marginHorizontal: 4,
    alignItems: 'center',
  },

  summaryNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#31D6B2',
  },

  summaryLabel: {
    color: 'white',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 7,
  },

  card: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 14,
    marginTop: 15,
  },

  heading: {
    color: '#0F2034',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  sectionTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 25,
  },

  price: {
    color: '#0E927D',
    fontWeight: 'bold',
    fontSize: 20,
  },

  productRow: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  productName: {
    color: '#0F2034',
    fontSize: 17,
    fontWeight: 'bold',
    flex: 1,
  },

  units: {
    color: '#0E927D',
    fontWeight: 'bold',
  },

  itemText: {
    color: '#64748B',
    fontSize: 14,
    marginVertical: 6,
  },

  barBackground: {
    height: 12,
    backgroundColor: '#E2E8F0',
    borderRadius: 6,
    flexDirection: 'row',
    overflow: 'hidden',
    marginVertical: 12,
  },

  barFill: {
    backgroundColor: '#0E927D',
  },

  dailyBar: {
    backgroundColor: '#2563EB',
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
