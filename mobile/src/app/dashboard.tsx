
import { Redirect, router, type Href } from 'expo-router';

import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
} from 'react-native';

import { useSession } from '../context/SessionContext';

// Features belonging to each employee
const roleFeatures: Record<string, string[]> = {

  server: [
    'Create Order',
    'View Menu',
    'Current Orders',
    'Checkout',
  ],

  kitchen: [
    'Incoming Food Orders',
    'Preparing Orders',
    'Ready Orders',
  ],

  bartender: [
    'Incoming Drink Orders',
    'Preparing Drinks',
    'Ready Orders',
  ],

  manager: [
    'Create Order',
    'View Menu',
    'Checkout',
    'Manage Inventory',
    'Receive Stock',
    'Record Waste',
    'Sales Reports',
    'Inventory Forecast',
    'Manage Orders',
  ],

};

const roleTitles: Record<string, string> = {

  server: 'Server Dashboard',

  kitchen: 'Kitchen Dashboard',

  bartender: 'Bartender Dashboard',

  manager: 'Manager Dashboard',

};

export default function DashboardScreen() {

  const { session, signOut } = useSession();

  if (!session) {
    return <Redirect href="/" />;
  }

  const employee = session.user;

  const features =
    roleFeatures[employee.role] ?? [];

  const dashboardTitle =
    roleTitles[employee.role] ??
    'Employee Dashboard';

  return (

    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
    >

      <Text style={styles.title}>
        All-in-One
      </Text>

      <Text style={styles.subtitle}>
        POS & Inventory Management
      </Text>

      {/* EMPLOYEE INFORMATION */}

      <View style={styles.employeeCard}>

        <Text style={styles.welcome}>
          Welcome!
        </Text>

        <Text style={styles.email}>
          {employee.email}
        </Text>

        <Text style={styles.role}>
          Role: {employee.role.toUpperCase()}
        </Text>

      </View>

      <Text style={styles.dashboardTitle}>
        {dashboardTitle}
      </Text>

      {/* EMPLOYEE FEATURES */}

      {features.map((feature) => {

        const isManager =
          employee.role === 'manager';

        const canUsePOS =
          employee.role === 'server' ||
          isManager;

        const menuAvailable =
          canUsePOS &&
          (
            feature === 'Create Order' ||
            feature === 'View Menu'
          );

        const ordersAvailable =
          canUsePOS &&
          (
            feature === 'Current Orders' ||
            feature === 'Manage Orders'
          );

        const preparationAvailable =
          employee.role === 'kitchen' ||
          employee.role === 'bartender';

        const checkoutAvailable =
          canUsePOS &&
          feature === 'Checkout';

        const inventoryAvailable =
          isManager &&
          (
            feature === 'Manage Inventory' ||
            feature === 'Receive Stock' ||
            feature === 'Record Waste'
          );

        // STEP 24: Sales reporting
        const reportsAvailable =
          isManager &&
          feature === 'Sales Reports';

        // STEP 24: Inventory forecasting
        const forecastAvailable =
          isManager &&
          feature === 'Inventory Forecast';

        // Display working feature buttons
        if (
          menuAvailable ||
          ordersAvailable ||
          preparationAvailable ||
          checkoutAvailable ||
          inventoryAvailable ||
          reportsAvailable ||
          forecastAvailable
        ) {

          return (

            <Pressable
              key={feature}
              style={styles.activeCard}
              onPress={() => {

                if (reportsAvailable) {

                  router.push('/reports');

                } else if (forecastAvailable) {

                  router.push('/forecast');

                } else if (inventoryAvailable) {

                  router.push('/inventory');

                } else if (checkoutAvailable) {

                  router.push('/checkout');

                } else if (preparationAvailable) {

                  router.push('/kitchen');

                } else if (ordersAvailable) {

                  router.push('/order');

                } else {

                  router.push('/menu');

                }

              }}
            >

              <Text style={styles.activeTitle}>
                {feature}
              </Text>

              <Text style={styles.activeStatus}>

                {reportsAvailable
                  ? 'Tap to View Sales Reports'
                  : forecastAvailable
                    ? 'Tap to View Inventory Forecast'
                    : inventoryAvailable
                      ? 'Tap to Manage Stock'
                      : checkoutAvailable
                        ? 'Tap to Complete Demo Sale'
                        : preparationAvailable
                          ? 'Tap to View Preparation Queue'
                          : ordersAvailable
                            ? 'Tap to View Saved Orders'
                            : 'Tap to Open POS'}

              </Text>

            </Pressable>

          );

        }

        // Fallback for future features
        return (

          <View
            key={feature}
            style={styles.featureCard}
          >

            <Text style={styles.featureTitle}>
              {feature}
            </Text>

            <Text style={styles.featureStatus}>
              Coming Soon
            </Text>

          </View>

        );

      })}

      {features.length === 0 && (

        <Text style={styles.subtitle}>
          No features are configured for this role.
        </Text>

      )}

      {employee.role === 'manager' && (
        <>
          <Pressable style={styles.activeCard} onPress={() => router.push('/advanced-forecast' as Href)}>
            <Text style={styles.activeTitle}>Advanced Inventory Forecast</Text>
            <Text style={styles.activeStatus}>Weekday demand and purchase planning</Text>
          </Pressable>
          <Pressable style={styles.activeCard} onPress={() => router.push('/compliance' as Href)}>
            <Text style={styles.activeTitle}>Compliance &amp; Open Tabs</Text>
            <Text style={styles.activeStatus}>Monitor overdue orders and alerts</Text>
          </Pressable>
        </>
      )}
      {/* SIGN OUT BUTTON */}

      <Pressable
        style={styles.logoutButton}
        onPress={signOut}
      >

        <Text style={styles.logoutText}>
          Sign Out
        </Text>

      </Pressable>

      <Text style={styles.footer}>
        All-in-One | Employee Portal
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
    padding: 24,
    paddingTop: 70,
    paddingBottom: 40,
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
    marginBottom: 25,
  },

  employeeCard: {
    backgroundColor: '#243B53',
    padding: 20,
    borderRadius: 15,
    marginBottom: 25,
  },

  welcome: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10,
  },

  email: {
    fontSize: 16,
    color: 'white',
    marginBottom: 10,
  },

  role: {
    color: '#31D6B2',
    fontWeight: 'bold',
    fontSize: 15,
  },

  dashboardTitle: {
    color: 'white',
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  activeCard: {
    backgroundColor: '#0E927D',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
  },

  activeTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },

  activeStatus: {
    color: '#D1FAE5',
    fontSize: 13,
    marginTop: 6,
  },

  featureCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
  },

  featureTitle: {
    color: '#0F2034',
    fontSize: 18,
    fontWeight: 'bold',
  },

  featureStatus: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 6,
  },

  logoutButton: {
    backgroundColor: '#B91C1C',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },

  logoutText: {
    color: 'white',
    fontSize: 17,
    fontWeight: 'bold',
  },

  footer: {
    color: '#A6BECC',
    textAlign: 'center',
    marginTop: 25,
  },

});
