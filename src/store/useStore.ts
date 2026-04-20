import { create } from "zustand";

// 授業データの型定義
interface Course {
	id: string;
	name: string;
	room: string;
}

// ホワイトボードに何を書くかのルールを決める
interface AppState {
	timetableData: Record<string, Course>; // 時間割データ本体
	setTimetableData: (data: Record<string, Course> | ((prev: Record<string, Course>) => Record<string, Course>)) => void;
}

// 実際のホワイトボードを作成
export const useStore = create<AppState>((set) => ({
	timetableData: {}, // 最初は空っぽ

	// ペンの役割 渡された新しいデータでホワイトボードのtimetableDataを上書き
    setTimetableData: (newData) => set((state) => ({
        timetableData: typeof newData === 'function' ? newData(state.timetableData) : newData,
    })),
}));
