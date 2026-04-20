import React from "react";
import { StyleSheet, Text, View, FlatList, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

// 投稿データの型を定義
interface Post {
	id: string;
	userName: string;
	userId: string;
	content: string;
	time: string;
}

// ダミーデータ
const DUMMY_POSTS: Post[] = [
	{
		id: "1",
		userName: "早稲田 太郎",
		userId: "@taro_w",
		content:
			"明日の電磁気学の小テスト、範囲どこからだっけ…？計算全く合わない😭",
		time: "10分前",
	},
	{
		id: "2",
		userName: "ゆにくろ",
		userId: "@uni_apparel",
		content: "今日のバイト、新作の品出し多すぎてめちゃくちゃ疲れたー。",
		time: "1時間前",
	},
	{
		id: "3",
		userName: "ギター弾き",
		userId: "@guitar_boc",
		content:
			"次のライブでBUMPの曲やるから、エフェクターボード黒で統一して新調したいな。",
		time: "2時間前",
	},
];

export default function HomeScreen() {
	// 1つの投稿を表示する部品
	const renderPost = ({ item }: { item: Post }) => (
		<View style={styles.postContainer}>
			{/* 左側のアイコン部分(今回はグレーの丸に人型アイコン) */}
            <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={24} color='gray' />
            </View>

            {/* 右側のテキスト部分 */}
            <View style={styles.postContent}>
                <View style={styles.postHeader}>
                    <Text style={styles.userName}>{item.userName}</Text>
                    <Text style={styles.userId}>{item.userId}</Text>
                </View>
                <Text style={styles.postText}>{item.content}</Text>
            </View>
		</View>
    );

	return (
        <View style={styles.screen}>
            {/* FlatListでリストをレンダリング */}
            <FlatList
                data={DUMMY_POSTS}
                keyExtractor={(item) => item.id} // 各要素のユニークなキー
                renderItem={renderPost} // どのように表示するか
            />

            {/* 右下の浮き出る投稿ボタン */}
            <TouchableOpacity style={styles.fab} activeOpacity={0.7}>
                <Ionicons name="add" size={30} color="white" />
            </TouchableOpacity>
		</View>
	);
}

const styles = StyleSheet.create({
	screen: {
		flex: 1,
		backgroundColor: "#FFFFFF", // 背景は真っ白に
	},
	postContainer: {
		flexDirection: "row",
		padding: 15,
		borderBottomWidth: 1,
		borderBottomColor: "#E1E8ED", // Xっぽい薄いグレーの区切り線
	},
	avatarPlaceholder: {
		width: 50,
		height: 50,
		borderRadius: 25, // 半径を幅の半分にして綺麗な丸にする
		backgroundColor: "#F5F8FA",
		justifyContent: "center",
		alignItems: "center",
		marginRight: 10,
	},
	postContent: {
		flex: 1,
	},
	postHeader: {
		flexDirection: "row",
		alignItems: "center",
		marginBottom: 5,
	},
	userName: {
		fontWeight: "bold",
		fontSize: 16,
		marginRight: 5,
	},
	userId: {
		color: "gray",
		fontSize: 14,
	},
	postText: {
		fontSize: 15,
		lineHeight: 20,
	},
	fab: {
		position: "absolute",
		bottom: 20,
		right: 20,
		backgroundColor: "#8B0000", // 早稲田カラー！
		width: 60,
		height: 60,
		borderRadius: 30,
		justifyContent: "center",
		alignItems: "center",
		shadowColor: "#000", // 以下は影をつける設定
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.3,
		shadowRadius: 3,
		elevation: 5, // Android専用の影設定
	},
});
