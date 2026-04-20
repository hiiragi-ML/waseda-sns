import React from "react";
import {
	StyleSheet,
	Text,
	View,
	ScrollView,
	TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useStore } from "../store/useStore";

export default function MyPageScreen() {
	const timetableData = useStore((state) => state.timetableData);

	const registeredClassesCount = Object.keys(timetableData).length;
	const earnedCredits = registeredClassesCount * 2;

	// プログレスバーを描画する関数
	const renderProgressBar = (label: string, current: number, max: number) => {
		// 達成率を計算
		const progressPercentage = Math.min((current / max) * 100, 100);

		return (
			<View style={styles.progressContainer}>
				{/* ラベルと数値 */}
				<View style={styles.progressHeader}>
					<Text style={styles.progressLabel}>{label}</Text>
					<Text style={styles.progressText}>
						{current} / {max} 単位
					</Text>
				</View>

				{/* プログレスバー本体 */}
				<View style={styles.progressBarBackground}>
					{/* 取得済みのパーセンテージ分だけ幅を広げる */}
					<View
						style={[
							styles.progressBarFill,
							{ width: `${progressPercentage}%` },
						]}
					/>
				</View>
			</View>
		);
	};

	return (
		<ScrollView style={styles.screen}>
			{/* プロフィールセクション */}
			<View style={styles.profileSection}>
				<View style={styles.avatar}>
					<Ionicons name="person" size={50} color="#CBD5E1" />
				</View>
				<Text style={styles.userName}>早稲田 太郎</Text>
				<Text style={styles.userFaculty}>理工学部 物理学科 3年</Text>
			</View>

			{/* 単位取得状況のカードセクション */}
			<View style={styles.card}>
				<Text style={styles.cardTitle}>単位取得状況</Text>
				<Text style={styles.cardSubtitle}>卒業まであと 44 単位</Text>

				{/* さっき作った関数を呼び出す */}
				{renderProgressBar("必修科目", earnedCredits, 20)}
				{renderProgressBar("選択科目", 24, 40)}
				{renderProgressBar("自由科目", 14, 24)}
			</View>

			{/* メニューリストセクション */}
			<View style={styles.menuSection}>
				<TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
					<Ionicons name="settings-outline" size={24} color="#333" />
					<Text style={styles.menuText}>アカウント設定</Text>
					<Ionicons
						name="chevron-forward"
						size={20}
						color="#CCC"
						style={styles.menuArrow}
					/>
				</TouchableOpacity>

				<TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
					<Ionicons name="sync-outline" size={24} color="#333" />
					<Text style={styles.menuText}>Moodle再同期</Text>
					<Ionicons
						name="chevron-forward"
						size={20}
						color="#CCC"
						style={styles.menuArrow}
					/>
				</TouchableOpacity>

				<TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
					<Ionicons
						name="log-out-outline"
						size={24}
						color="#D9534F"
					/>
					<Text style={[styles.menuText, { color: "#D9534F" }]}>
						ログアウト
					</Text>
					<Ionicons
						name="chevron-forward"
						size={20}
						color="#CCC"
						style={styles.menuArrow}
					/>
				</TouchableOpacity>
			</View>
		</ScrollView>
	);
}

const styles = StyleSheet.create({
	screen: {
		flex: 1,
		backgroundColor: "#F5F8FA", // 全体の背景は薄いグレー
	},
	profileSection: {
		alignItems: "center",
		paddingVertical: 30,
		backgroundColor: "#FFFFFF",
		borderBottomWidth: 1,
		borderBottomColor: "#E1E8ED",
	},
	avatar: {
		width: 90,
		height: 90,
		borderRadius: 45,
		backgroundColor: "#F0F3F5",
		justifyContent: "center",
		alignItems: "center",
		marginBottom: 10,
	},
	userName: {
		fontSize: 22,
		fontWeight: "bold",
		marginBottom: 5,
	},
	userFaculty: {
		fontSize: 14,
		color: "gray",
	},
	card: {
		backgroundColor: "#FFFFFF",
		margin: 15,
		padding: 20,
		borderRadius: 12,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.05,
		shadowRadius: 4,
		elevation: 2, // Android用の影
	},
	cardTitle: {
		fontSize: 18,
		fontWeight: "bold",
		marginBottom: 5,
	},
	cardSubtitle: {
		fontSize: 13,
		color: "gray",
		marginBottom: 20,
	},
	progressContainer: {
		marginBottom: 15,
	},
	progressHeader: {
		flexDirection: "row",
		justifyContent: "space-between",
		marginBottom: 5,
	},
	progressLabel: {
		fontSize: 14,
		fontWeight: "600",
		color: "#333",
	},
	progressText: {
		fontSize: 14,
		color: "gray",
	},
	progressBarBackground: {
		height: 10,
		backgroundColor: "#E1E8ED", // グラフの背景色（グレー）
		borderRadius: 5,
		overflow: "hidden", // はみ出した部分を隠す
	},
	progressBarFill: {
		height: "100%",
		backgroundColor: "#8B0000", // 取得済みの色（早稲田カラー）
		borderRadius: 5,
	},
	menuSection: {
		backgroundColor: "#FFFFFF",
		borderTopWidth: 1,
		borderBottomWidth: 1,
		borderColor: "#E1E8ED",
		marginTop: 10,
		marginBottom: 40, // スクロールの一番下に余白
	},
	menuItem: {
		flexDirection: "row",
		alignItems: "center",
		paddingVertical: 15,
		paddingHorizontal: 20,
		borderBottomWidth: 1,
		borderBottomColor: "#F0F3F5",
	},
	menuText: {
		fontSize: 16,
		marginLeft: 15,
		color: "#333",
	},
	menuArrow: {
		marginLeft: "auto", // これを指定すると、右端に寄ってくれます！
	},
});
