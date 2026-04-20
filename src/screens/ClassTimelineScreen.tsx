import React from "react";
import { StyleSheet, Text, View, FlatList } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function ClassTimelineScreen({ route }: any) {
	// 前の画面から渡されたパラメータを受け取る
	const { courseName } = route.params;

	// その授業専用のダミー投稿データ
	const DUMMY_POSTS = [
		{
			id: "1",
			userName: "物理学科の民",
			content: `${courseName}の課題、問3の計算が全く合わないんだけど誰か助けて😭`,
		},
		{
			id: "2",
			userName: "早稲田 太郎",
			content: "明日の小テストの範囲って第4章までだっけ？",
		},
	];

	const renderPost = ({ item }: any) => (
		<View style={styles.postContainer}>
			<View style={styles.avatarPlaceholder}>
				<Ionicons name="person" size={20} color="gray" />
			</View>
			<View style={styles.postContent}>
				<Text style={styles.userName}>{item.userName}</Text>
				<Text style={styles.postText}>{item.content}</Text>
			</View>
		</View>
	);

	return (
		<View style={styles.screen}>
			<FlatList
				data={DUMMY_POSTS}
				keyExtractor={(item) => item.id}
				renderItem={renderPost}
			/>
		</View>
	);
}

const styles = StyleSheet.create({
	screen: { flex: 1, backgroundColor: "#FFFFFF" },
	postContainer: {
		flexDirection: "row",
		padding: 15,
		borderBottomWidth: 1,
		borderBottomColor: "#E1E8ED",
	},
	avatarPlaceholder: {
		width: 40,
		height: 40,
		borderRadius: 20,
		backgroundColor: "#F5F8FA",
		justifyContent: "center",
		alignItems: "center",
		marginRight: 10,
	},
	postContent: { flex: 1 },
	userName: { fontWeight: "bold", fontSize: 15, marginBottom: 5 },
	postText: { fontSize: 14, lineHeight: 20 },
});
