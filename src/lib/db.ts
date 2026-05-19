import Dexie from "dexie";

export interface OfflineScore {
	id?: number;
	gymnastId: string;
	gymnastName: string;
	categoryName: string;
	judgesPanelId: string;
	apparatus: string;
	score1: number;
	score2: number;
	synced: boolean; // If the score has been synced to the server
}

class ScoresDB extends Dexie {
	scores!: Dexie.Table<OfflineScore, number>;

	constructor() {
		super("ScoresDB");
		this.version(2).stores({
			scores: "++id, gymnastId, judgesPanelId, synced",
		});
		this.scores = this.table("scores");
	}
}

export const db = new ScoresDB();
