"use client"
import { NavigationContainer } from "@react-navigation/native"
import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import { ActivityIndicator, Platform, StyleSheet, TouchableOpacity, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { SafeAreaProvider } from "react-native-safe-area-context"

import { AuthProvider, useAuth } from "./context/AuthContext"
import LoginScreen from "./screens/LoginScreen"
import RegisterScreen from "./screens/RegisterScreen"
import RetailerDashboard from "./screens/retailer/Dashboard"
import RechargeScreen from "./screens/retailer/RechargeScreen"
import WalletScreen from "./screens/retailer/WalletScreen"
import AnalyticsScreen from "./screens/AnalyticsScreen"
import DistributorDashboard from "./screens/distributor/Dashboard"
import ProfileScreen from "./screens/ProfileScreen"
import RetailersScreen from "./screens/distributor/RetailersScreen"

const Stack = createNativeStackNavigator()
const Tab = createBottomTabNavigator()

const TEAL_PRIMARY = "#047E8B"

const AuthStack = () => (
  <Stack.Navigator id="AuthStack" screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
)

function CenterRechargeTabButton({ onPress }: { onPress?: (e: any) => void }) {
  return (
    <TouchableOpacity
      style={styles.centerBtnWrapper}
      onPress={onPress}
      activeOpacity={0.9}
      accessibilityLabel="Quick Recharge"
    >
      <View style={styles.centerBtn}>
        <Ionicons name="qr-code-outline" size={24} color="#FFFFFF" />
      </View>
    </TouchableOpacity>
  )
}

const RetailerTabs = () => (
  <Tab.Navigator
    id="RetailerTabs"
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName: keyof typeof Ionicons.glyphMap = "home-outline"
        if (route.name === "Dashboard") iconName = focused ? "home" : "home-outline"
        else if (route.name === "Analytics") iconName = focused ? "receipt" : "receipt-outline"
        else if (route.name === "Wallet") iconName = focused ? "wallet" : "wallet-outline"
        else if (route.name === "Profile") iconName = focused ? "person" : "person-outline"

        return <Ionicons name={iconName} size={size} color={color} />
      },
      tabBarActiveTintColor: TEAL_PRIMARY,
      tabBarInactiveTintColor: "#6B7280",
      tabBarShowLabel: false,
      tabBarStyle: styles.tabBar,
      headerStyle: { backgroundColor: TEAL_PRIMARY },
      headerTintColor: "#FFFFFF",
      headerTitleStyle: { fontWeight: "700" },
    })}
  >
    <Tab.Screen
      name="Dashboard"
      component={RetailerDashboard}
      options={{ headerShown: false }}
    />
    <Tab.Screen
      name="Analytics"
      component={AnalyticsScreen}
      options={{ title: "Bills & Analytics" }}
    />
    <Tab.Screen
      name="Recharge"
      component={RechargeScreen}
      options={{
        title: "Recharge",
        tabBarButton: (props) => <CenterRechargeTabButton onPress={props.onPress} />,
      }}
    />
    <Tab.Screen name="Wallet" component={WalletScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
)

const DistributorTabs = () => (
  <Tab.Navigator
    id="DistributorTabs"
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName: keyof typeof Ionicons.glyphMap = "home"
        if (route.name === "Dashboard") iconName = focused ? "home" : "home-outline"
        else if (route.name === "Retailers") iconName = focused ? "people" : "people-outline"
        else if (route.name === "Wallet") iconName = focused ? "wallet" : "wallet-outline"
        else if (route.name === "Profile") iconName = focused ? "person" : "person-outline"

        return <Ionicons name={iconName} size={size} color={color} />
      },
      tabBarActiveTintColor: TEAL_PRIMARY,
      tabBarInactiveTintColor: "#9ca3af",
      headerShown: true,
    })}
  >
    <Tab.Screen name="Dashboard" component={DistributorDashboard} />
    <Tab.Screen name="Retailers" component={RetailersScreen} />
    <Tab.Screen name="Wallet" component={WalletScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
)

function RootNavigator() {
  const { isLoading, isSignedIn, user } = useAuth()

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={TEAL_PRIMARY} />
      </View>
    )
  }

  return (
    <NavigationContainer>
      {isSignedIn ? user?.role === "retailer" ? <RetailerTabs /> : <DistributorTabs /> : <AuthStack />}
    </NavigationContainer>
  )
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  )
}

const styles = StyleSheet.create({
  tabBar: {
    height: Platform.OS === "ios" ? 80 : 64,
    paddingBottom: Platform.OS === "ios" ? 20 : 8,
    paddingTop: 8,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    elevation: 10,
    shadowColor: "#000000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: -2 },
  },
  centerBtnWrapper: {
    top: -18,
    justifyContent: "center",
    alignItems: "center",
  },
  centerBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: TEAL_PRIMARY,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
    borderColor: "#FFFFFF",
    elevation: 6,
    shadowColor: "#047E8B",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
})
