import { useNavigation } from "@react-navigation/native";
import React, { useState, useEffect, useRef } from "react";
import {
	StyleSheet,
	Text,
	View,
	ScrollView,
	TouchableOpacity,
	Modal,
	SafeAreaView, // スマホの上のノッチを避けるための部品
	Button,
	Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { WebView } from "react-native-webview";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { useStore } from "../store/useStore";

const DAYS = ["月", "火", "水", "木", "金"];
const PERIODS = [1, 2, 3, 4, 5, 6];

export default function TimetableScreen() {
	const [isWebViewVisible, setWebViewVisible] = useState(false);
	const navigation = useNavigation<any>();
	const webViewRef = useRef<any>(null);

	// 状態管理のセット
	const timetableData = useStore((state) => state.timetableData);
	const setTimetableData = useStore((state) => state.setTimetableData);

	const [unplacedCourses, setUnplacedCourses] = useState<any[]>([]);
	const [selectedCourse, setSelectedCourse] = useState<any | null>(null);

	const [isUnplacedListOpen, setIsUnplacedListOpen] = useState(true);

	// -------------------
	// オートセーブ＆ロード
	// -------------------

	// 最初の読み込みが終わったかどうかを判定する
	const [isLoaded, setIsLoaded] = useState(false);

	// アプリ起動時にスマホの金庫からデータを読み込む
	useEffect(() => {
		const loadData = async () => {
			try {
				const savedTimetable =
					await AsyncStorage.getItem("@timetable_data");
				const savedUnplaced =
					await AsyncStorage.getItem("@unplaced_courses");

				// 金庫にデータが入っていたら，JSON.parseで元の形に戻す
				if (savedTimetable)
					setTimetableData(JSON.parse(savedTimetable));
				if (savedUnplaced)
					setUnplacedCourses(JSON.parse(savedUnplaced));
			} catch (error) {
				console.log("読み込みエラー:", error);
			} finally {
				setIsLoaded(true);
			}
		};
		loadData();
	}, []);

	// データが変わるたびにセーブ
	useEffect(() => {
		const saveData = async () => {
			// 最初の読み込みが終わってからじゃないと，空っぽの初期データで上書きしちゃう
			if (isLoaded) {
				try {
					// JSON.stringifyでデータを文字列にして保存
					await AsyncStorage.setItem(
						"@timetable_data",
						JSON.stringify(timetableData),
					);
					await AsyncStorage.setItem(
						"@unplaced_courses",
						JSON.stringify(unplacedCourses),
					);
				} catch (error) {
					console.log("保存エラー:", error);
				}
			}
		};

		saveData();
	}, [timetableData, unplacedCourses, isLoaded]);

	// -------------------
	// スパイのコードを作成
	// -------------------
	const scrapingScript = `
	try {
		// ちゃんとダッシュボードを開いているかチェック
		if(window.location.href.includes('my/')){
			var courseElements = document.querySelectorAll('a.coursename');
			var extractedCourses = [];

			courseElements.forEach(function(el) {
				var text = el.innerText.trim();
				var cleanName = text.replace(/^コース名\\s*/, '').trim();

				var href = el.getAttribute('href') || '';
				var idMatch = href.match(/id=(\\d+)/);
				var id = idMatch ? idMatch[1] : Math.random().toString();

				extractedCourses.push({
					id: id,
					name: cleanName,
					room: '未設定'
				});
			});

			if (extractedCourses.length > 0){
				window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'SUCCESS', data: extractedCourses }));
			} else {
				// 授業が見つからなかったら
			window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'ERROR', message: '授業が見つかりません。Moodleのコース一覧が表示されているか確認してください。'}));
			}
		} else {
			// ダッシュボード以外のページでボタンを押してしまった場合
			window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'ERROR', message: 'Moodleの「マイコース」画面を開いてから取得ボタンを教えてください'}));
		}
	} catch (e) {
		window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'ERROR', message: e.message }));
	}
		true;
	`;

	// -------------------
	// 本部で通信を受け取る
	// -------------------
	const handleWebViewMessage = (event: any) => {
		try {
			const message = JSON.parse(event.nativeEvent.data);
			if (message.type === "SUCCESS") {
				// 取得した授業を「未配置リスト」にセットする
				setUnplacedCourses(message.data);
				setWebViewVisible(false);
				Alert.alert(
					"取得成功",
					`${message.data.length}件の授業を取得しました。`,
				);
			} else if (message.type === "ERROR") {
				Alert.alert("取得失敗", message.message);
			}
		} catch (error) {
			console.log("通信パースエラー:", error);
		}
	};

	// -------------------
	// マス目をタップしたときの処理
	// -------------------
	const handleCellPress = (day: string, period: number) => {
		const key = `${day}-${period}`;
		const existingCourse = timetableData[key];

		if (selectedCourse) {
			// パターンA 配置
			setTimetableData((prev) => ({ ...prev, [key]: selectedCourse }));

			// 未配置リストからその授業を消す
			setUnplacedCourses((prev) =>
				prev.filter((c) => c.id !== selectedCourse.id),
			);

			// 選択状態を解除
			setSelectedCourse(null);
		} else if (existingCourse) {
			// パターンB 何も選択してない状態で配置済みの授業をタップ → 掲示板へ移動
			navigation.navigate("ClassTimeline", {
				courseName: existingCourse.name,
			});
		}
	};

	const handleCellLongPress = (day: string, period: number) => {
		const key = `${day}-${period}`;
		const existingCourse = timetableData[key];

		if (existingCourse) {
			Alert.alert(
				"授業を外す",
				`${existingCourse.name}を時間割から外しますか？`,
				[
					{ text: "キャンセル", style: "cancel" },
					{
						text: "外す",
						style: "destructive",
						onPress: () => {
							// 時間割データから削除する
							const newData = { ...timetableData };
							delete newData[key];
							setTimetableData(newData);

							// 下の未配置リストに授業を戻す
							setUnplacedCourses((prev) => [
								...prev,
								existingCourse,
							]);

							// もしリストが閉じていたら，開く
							setIsUnplacedListOpen(true);
						},
					},
				],
			);
		}
	};

	const renderCell = (day: string, period: number) => {
		const key = `${day}-${period}`;
		const course = timetableData[key];

		return (
			<TouchableOpacity
				key={key}
				style={[
					styles.cell,
					selectedCourse ? styles.cellPlacingMode : null,
				]}
				activeOpacity={0.6}
				onPress={() => handleCellPress(day, period)}
				onLongPress={() => handleCellLongPress(day, period)}
			>
				{course ? (
					<View style={styles.courseCard}>
						<Text style={styles.courseName} numberOfLines={2}>
							{course.name}
						</Text>
					</View>
				) : null}
			</TouchableOpacity>
		);
	};

	return (
		<SafeAreaView style={styles.screen}>
			<View style={styles.header}>
				<Text style={styles.headerTitle}>春学期 時間割</Text>
				<TouchableOpacity
					style={styles.syncButton}
					activeOpacity={0.8}
					onPress={() => setWebViewVisible(true)}
				>
					<Ionicons name="sync" size={16} color="white" />
					<Text style={styles.syncButtonText}>Moodle連携</Text>
				</TouchableOpacity>
			</View>

			<ScrollView style={styles.scrollContainer}>
				<View style={styles.grid}>
					<View style={styles.row}>
						<View style={styles.timeColumn} />
						{DAYS.map((day) => (
							<View key={day} style={styles.dayHeader}>
								<Text style={styles.dayText}>{day}</Text>
							</View>
						))}
					</View>

					{PERIODS.map((period) => (
						<View key={period} style={styles.row}>
							<View style={styles.timeColumn}>
								<Text style={styles.periodText}>{period}</Text>
							</View>
							{DAYS.map((day) => renderCell(day, period))}
						</View>
					))}
				</View>
			</ScrollView>

			{/* ---------------- */}
			{/* 未配置リストのUI */}
			{/* ---------------- */}
			{unplacedCourses.length > 0 && (
				<View style={styles.unplacedContainer}>
					<View style={styles.unplacedHeaderRow}>
						<Text style={styles.unplacedTitle}>
							{selectedCourse
								? "配置するマスをタップしてください"
								: "配置する授業を選んでください"}
						</Text>
						{/* 開閉ボタン */}
						<TouchableOpacity
							style={styles.toggleButton}
							onPress={() =>
								setIsUnplacedListOpen(!isUnplacedListOpen)
							}
						>
							<Ionicons
								name={
									isUnplacedListOpen
										? "chevron-down"
										: "chevron-up"
								}
								size={24}
								color="gray"
							/>
						</TouchableOpacity>
					</View>

					{/* isUnplacedListOpenがtrueのときだけ表示 */}
					{isUnplacedListOpen && (
						<ScrollView
							style={styles.unplacedScrollView}
							contentContainerStyle={styles.unplacedList}
							showsVerticalScrollIndicator={true}
						>
							{unplacedCourses.map((course) => (
								<TouchableOpacity
									key={course.id}
									style={[
										styles.unplacedChip,
										selectedCourse?.id === course.id &&
											styles.selectedChip,
									]}
									onPress={() => setSelectedCourse(course)}
								>
									<Text
										style={[
											styles.unplacedChipText,
											selectedCourse?.id === course.id &&
												styles.selectedChipText,
										]}
									>
										{course.name}
									</Text>
								</TouchableOpacity>
							))}
						</ScrollView>
					)}
				</View>
			)}

			{/* WebViewを表示するためのModal画面 */}
			<Modal
				visible={isWebViewVisible}
				animationType="slide"
				presentationStyle="pageSheet"
			>
				<SafeAreaView style={styles.modalContainer}>
					{/* 閉じるボタンのエリア */}
					<View style={styles.modalHeader}>
						<TouchableOpacity
							style={styles.fetchButton}
							onPress={() => {
								if (webViewRef.current) {
									webViewRef.current.injectJavaScript(
										scrapingScript,
									);
								}
							}}
						>
							<Text style={styles.fetchButtonText}>
								授業データを取得
							</Text>
						</TouchableOpacity>

						<Button
							title="閉じる"
							onPress={() => setWebViewVisible(false)}
						/>
					</View>

					{/* WebView本体 */}
					<WebView
						ref={webViewRef}
						source={{ uri: "https://wsdmoodle.waseda.jp/" }}
						style={{ flex: 1 }}
						onMessage={handleWebViewMessage}
						javaScriptEnabled={true}
					/>
				</SafeAreaView>
			</Modal>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	// 既存のスタイル
	screen: { flex: 1, backgroundColor: "#FFFFFF" },
	header: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		paddingHorizontal: 15,
		paddingVertical: 10,
		borderBottomWidth: 1,
		borderBottomColor: "#E1E8ED",
	},
	headerTitle: { fontSize: 20, fontWeight: "bold" },
	syncButton: {
		flexDirection: "row",
		backgroundColor: "#8B0000",
		paddingHorizontal: 12,
		paddingVertical: 8,
		borderRadius: 20,
		alignItems: "center",
	},
	syncButtonText: { color: "white", fontWeight: "bold", marginLeft: 4 },
	scrollContainer: { flex: 1 },
	grid: { padding: 5, paddingBottom: 20 },
	row: { flexDirection: "row" },
	timeColumn: { width: 25, justifyContent: "center", alignItems: "center" },
	periodText: { color: "gray", fontWeight: "bold" },
	dayHeader: { flex: 1, alignItems: "center", paddingVertical: 5 },
	dayText: { color: "gray", fontWeight: "bold" },
	cell: {
		flex: 1,
		height: 80,
		borderWidth: 0.5,
		borderColor: "#E1E8ED",
		padding: 2,
	},
	courseCard: {
		flex: 1,
		backgroundColor: "#FDECEF",
		borderRadius: 4,
		padding: 4,
		overflow: "hidden",
	},
	courseName: {
		fontSize: 11,
		fontWeight: "bold",
		color: "#8B0000",
		marginBottom: 2,
	},

	// 新しく追加するスタイル
	cellPlacingMode: {
		backgroundColor: "#F0F8FF", // 配置モード中はマス目を少し青白くして誘う
	},
	unplacedContainer: {
		padding: 15,
		backgroundColor: "#F8F9FA",
		borderTopWidth: 1,
		borderTopColor: "#E1E8ED",
		maxHeight: 250,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: -2 },
		shadowOpacity: 0.1,
		shadowRadius: 4,
		elevation: 5,
	},
	unplacedTitle: {
		fontSize: 14,
		fontWeight: "bold",
		color: "#333",
		marginBottom: 10,
	},
	unplacedScrollView: {
		// スクロールビュー自体のスタイル
	},
	unplacedList: {
		flexDirection: "row",
		flexWrap: "wrap",
		paddingBottom: 10,
	},
	unplacedChip: {
		backgroundColor: "#FFFFFF",
		borderWidth: 1,
		borderColor: "#CCC",
		borderRadius: 20,
		paddingHorizontal: 15,
		paddingVertical: 8,
		marginRight: 10,
		marginBottom: 10,
	},
	unplacedChipText: {
		fontSize: 14,
		color: "#333",
	},
	unplacedHeaderRow: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		marginBottom: 10,
	},
	toggleButton: {
		padding: 5,
	},
	selectedChip: {
		backgroundColor: "#8B0000", // 選んだら早稲田カラーに！
		borderColor: "#8B0000",
	},
	selectedChipText: {
		color: "#FFFFFF",
		fontWeight: "bold",
	},

	modalContainer: { flex: 1, backgroundColor: "#fff" },
	modalHeader: {
		flexDirection: "row",
		justifyContent: "flex-end",
		padding: 10,
		borderBottomWidth: 1,
		borderBottomColor: "#E1E8ED",
	},
	fetchButton: {
		backgroundColor: "#8B0000",
		paddingHorizontal: 15,
		paddingVertical: 8,
		borderRadius: 8,
	},
	fetchButtonText: {
		color: "white",
		fontWeight: "bold",
	},
});
