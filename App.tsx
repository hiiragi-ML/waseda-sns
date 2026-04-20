import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";

import HomeScreen from "./src/screens/HomeScreen";
import TimetableScreen from "./src/screens/TimetableScreen";
import MyPageScreen from "./src/screens/MyPageScreen";
import ClassTimelineScreen from "./src/screens/ClassTimelineScreen";

// ボトムtabのナビゲータを作成
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// いままでのtabナビゲーションを1つの関数にまとめる
function TabNavigator() {
	return (
		<Tab.Navigator
			screenOptions={({ route }) => ({
				tabBarIcon: ({ focused, color, size }) => {
					let iconName: any;
					if (route.name === "ホーム")
						iconName = focused ? "home" : "home-outline";
					else if (route.name === "時間割")
						iconName = focused ? "calendar" : "calendar-outline";
					else if (route.name === "マイページ")
						iconName = focused ? "person" : "person-outline";
					return (
						<Ionicons name={iconName} size={size} color={color} />
					);
				},
				tabBarActiveTintColor: "#8B0000",
				tabBarInactiveTintColor: "gray",
			})}
		>
			<Tab.Screen name="ホーム" component={HomeScreen} />
			<Tab.Screen name="時間割" component={TimetableScreen} />
			<Tab.Screen name="マイページ" component={MyPageScreen} />
		</Tab.Navigator>
	);
}

// アプリの根幹をStackにする
// アプリの根幹(Appコンポーネント)
export default function App() {
	return (
		// NavigationContainerでアプリ全体を囲むのがルール
		<NavigationContainer>
			<Stack.Navigator>
				{/* 1枚目の画面 */}
				<Stack.Screen
					name="MainTabs"
					component={TabNavigator}
					options={{ headerShown: false }}
				/>

				{/* 2枚目の画面 */}
				<Stack.Screen
					name="ClassTimeline"
					component={ClassTimelineScreen}
					// 画面の上のタイトルを渡された授業名にする設定
					options={({ route }: any) => ({
						title: `${route.params.courseName} の掲示板`,
					})}
				/>
			</Stack.Navigator>
		</NavigationContainer>
	);
}
