import { GameState } from './GameLogic';

export interface SavedState {
    level: number;
    score: number;
    walletAddress?: string;
    timestamp: number;
}

export class PersistenceManager {
    private static KEY = 'GLITCH_PROTOCOL_SAVE';

    static save(state: GameState, walletAddress?: string) {
        const data: SavedState = {
            level: state.level,
            score: state.score,
            walletAddress,
            timestamp: Date.now()
        };
        localStorage.setItem(this.KEY, JSON.stringify(data));
        console.log('>>> SYSTEM_STATE_STAYED_IN_LOCAL_STORAGE');
    }

    static load(): SavedState | null {
        const data = localStorage.getItem(this.KEY);
        if (!data) return null;
        try {
            return JSON.parse(data);
        } catch (e) {
            console.error('FAILED_TO_LOAD_SYSTEM_STATE');
            return null;
        }
    }

    static clear() {
        localStorage.removeItem(this.KEY);
    }
}
