import * as THREE from 'three';

export interface GameState {
    playerPos: THREE.Vector3;
    dataFragments: THREE.Vector3[];
    guards: { pos: THREE.Vector3; angle: number; path: THREE.Vector3[] }[];
    score: number;
    level: number;
    signalHeat: number;
    isCloaked: boolean;
    isGameOver: boolean;
    isWin: boolean;
    proximityToFragment: number;
    nearestGuardDistance: number;
}

export class GameLogic {
    state: GameState;

    constructor(savedState?: { level: number; score: number }) {
        this.state = {
            playerPos: new THREE.Vector3(0, 0, 0),
            dataFragments: [],
            guards: [],
            score: savedState?.score || 0,
            level: savedState?.level || 1,
            signalHeat: 0,
            isCloaked: false,
            isGameOver: false,
            isWin: false,
            proximityToFragment: 0,
            nearestGuardDistance: 100
        };
        this.generateLevel(this.state.level);
    }

    generateLevel(level: number) {
        this.state.level = level;
        this.state.playerPos.set(0, 0, 0);
        this.state.isWin = false;

        // Scale map size and difficulty with level depth
        const range = 10 + Math.min(level * 2, 30);

        // Procedural Fragments
        const fragCount = 3 + Math.floor(level / 2);
        this.state.dataFragments = Array.from({ length: fragCount }, () => {
            return new THREE.Vector3(
                (Math.random() - 0.5) * range * 2,
                0,
                (Math.random() - 0.5) * range * 2
            );
        });

        // Procedural Guards
        const guardCount = 1 + Math.floor(level / 1.5);
        this.state.guards = Array.from({ length: guardCount }, () => {
            const start = new THREE.Vector3(
                (Math.random() - 0.5) * range * 1.5,
                0,
                (Math.random() - 0.5) * range * 1.5
            );
            const moveRange = 5 + Math.min(level, 15);
            const end = start.clone().add(new THREE.Vector3(
                (Math.random() - 0.5) * moveRange,
                0,
                (Math.random() - 0.5) * moveRange
            ));
            return {
                pos: start.clone(),
                angle: 0,
                path: [end, start]
            };
        });
    }

    restore(level: number, score: number) {
        this.state.score = score;
        this.generateLevel(level);
    }

    update(delta: number, keys: Record<string, boolean>) {
        if (this.state.isGameOver) return;

        // Ability Management
        const isOverclocking = (keys['shift'] || keys['keyshift']) && this.state.signalHeat < 100;
        this.state.isCloaked = (keys['e'] || keys['keye']) && this.state.signalHeat < 80;

        if (isOverclocking) this.state.signalHeat += delta * 40;
        else if (this.state.isCloaked) this.state.signalHeat += delta * 25;
        else this.state.signalHeat = Math.max(0, this.state.signalHeat - delta * 15);

        // Movement
        let currentSpeed = 6 * delta;
        if (isOverclocking) currentSpeed *= 1.8;

        if (keys['w'] || keys['keyw'] || keys['arrowup']) this.state.playerPos.z -= currentSpeed;
        if (keys['s'] || keys['keys'] || keys['arrowdown']) this.state.playerPos.z += currentSpeed;
        if (keys['a'] || keys['keya'] || keys['arrowleft']) this.state.playerPos.x -= currentSpeed;
        if (keys['d'] || keys['keyd'] || keys['arrowright']) this.state.playerPos.x += currentSpeed;

        // Collision with Fragments
        let closestDist = 100;
        this.state.dataFragments = this.state.dataFragments.filter(frag => {
            const dist = this.state.playerPos.distanceTo(frag);
            if (dist < closestDist) closestDist = dist;

            if (dist < 1.4) { // Increased for better feel
                this.state.score += 100 * this.state.level;
                return false;
            }
            return true;
        });
        this.state.proximityToFragment = closestDist;

        if (this.state.dataFragments.length === 0) {
            console.log(`>>> LEVEL_${this.state.level}_CLEARED!`);
            this.generateLevel(this.state.level + 1);
        }

        // Guard Detection Logic
        this.state.guards.forEach(guard => {
            if (!guard.path || guard.path.length === 0) return;

            // Simple path ping-pong
            const target = guard.path[0];
            const dir = target.clone().sub(guard.pos).normalize();
            guard.pos.add(dir.multiplyScalar(delta * 2));

            if (guard.pos.distanceTo(target) < 0.1) {
                guard.path.reverse();
            }

            // Detection FOV
            const d = this.state.playerPos.distanceTo(guard.pos);
            if (d < 1.5 && !this.state.isCloaked) {
                this.state.isGameOver = true;
            }
        });
    }
}
