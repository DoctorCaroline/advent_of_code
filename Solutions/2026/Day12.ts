import * as utils from "../../AdventOfCodeUtils";

const __namePattern = /^Room "(.)":$/;
const __dirs = utils._getAdjacents([0, 0]);
const __exits: utils.NumberKeyedObject<number[]> = {};

/** Day 12 Solution */
export function solution(rawInput: string[]): utils.Solution {

	const rooms: utils.StringKeyedObject<IRoom> = {};

	let currentRoom: IRoom = { name: "", recursive: [], mundane: [], costs: [] };
	for (const line of rawInput) {
		const name = line.match(__namePattern);
		if (name) {
			currentRoom.name = name[1];
			rooms[currentRoom.name] = currentRoom;
			continue;
		}
		if (line.includes("#") || line.includes(".")) {
			currentRoom.mundane.push(line.split(""));
			continue;
		}
		if (line.length) {
			currentRoom.recursive.push(line.split(""));
			continue;
		}
		if (currentRoom.name && currentRoom.mundane.length && currentRoom.recursive.length) {
			currentRoom = { name: "", recursive: [], mundane: [], costs: [] };
		}
	}
	const maxIdx = currentRoom.recursive.length - 1;
	__exits[Direction.n] = [0, maxIdx / 2];
	__exits[Direction.e] = [maxIdx / 2, maxIdx];
	__exits[Direction.s] = [maxIdx, maxIdx / 2];
	__exits[Direction.w] = [maxIdx / 2, 0];

	for (const name in rooms) {
		__mundaneDijkstra(rooms[name]);
	}

	for (let level = 0; level < 9; level++) {
		for (const name in rooms) {
			__recursiveDijkstra(rooms, rooms[name], level);
		}
	}

	const tCosts = rooms["T"].costs;
	const topLevel = tCosts[tCosts.length - 1];
	return [topLevel[10]];
}

function __mundaneDijkstra(room: IRoom): void {
	const costs: TraversalCosts = {};
	room.costs.push(costs);
	const map = room.mundane;
	for (const dir in __exits) {
		const start = __exits[dir];
		const visited: Set<string> = new Set();
		visited.add(start.join(","));
		const queue: utils.Heap<IDijkstraState> = new utils.Heap((a, b) => a.cost > b.cost ? 1 : -1);
		queue.add({ location: start, cost: 0n });
		while (queue.length) {
			const { location, cost } = queue.pop()!;
			const exit = __getExit(location);
			if (cost > 1 && exit) {
				costs[+dir + exit] = cost;
				continue;
			}
			
			for (const direction of __dirs) {
				const nextPos = [location[0] + direction[0], location[1] + direction[1]];
				if (map[nextPos[0]]?.[nextPos[1]] !== ".") { continue; }
				const nextPosStr = nextPos.join(",");
				if (visited.has(nextPosStr)) { continue; }
				visited.add(nextPosStr);
				queue.add({ cost: cost + 1n, location: nextPos });
			}
		}
	}
}

function __recursiveDijkstra(rooms: utils.StringKeyedObject<IRoom>, room: IRoom, level: number): void {
	const costs: TraversalCosts = {};
	room.costs.push(costs);
	const map = room.recursive;
	for (const dir in __exits) {
		const start = [...__exits[dir], +dir];
		const visited: Set<string> = new Set();
		const queue: utils.Heap<IDijkstraState> = new utils.Heap((a, b) => a.cost > b.cost ? 1 : -1);
		queue.add({ location: start, cost: 0n });
		while (queue.length) {
			const { location, cost } = queue.pop()!;
			const locStr = location.join(",");
			if (visited.has(locStr)) { continue; }
			visited.add(locStr);
			const exit = __getExit(location);
			if (cost > 1 && exit) {
				costs[+dir + exit] = cost;
				continue;
			}

			// Traverse within current cell
			const currentCellType = map[location[0]][location[1]];
			const cellTraversalCosts = rooms[currentCellType].costs[level];
			for (let dirPow = 0; dirPow < 4; dirPow++) {
				const direction = 2 ** dirPow;
				if (direction === location[2]) { continue; }
				const traversalSerial = location[2] + direction;
				const traversalCost = cellTraversalCosts[traversalSerial];
				if (!traversalCost) { continue; }
				const nextPos = [...location];
				nextPos[2] = direction;
				queue.add({ location: nextPos, cost: cost + traversalCost });
			}

			// Cross into adjacent cell
			switch (location[2]) {
				case Direction.n:
					location[0]--; location[2] = Direction.s;
					break;
				case Direction.e:
					location[1]++; location[2] = Direction.w;
					break;
				case Direction.s:
					location[0]++; location[2] = Direction.n;
					break;
				case Direction.w:
					location[1]--; location[2] = Direction.e;
					break;
			}
			if (!room.recursive[location[0]]?.[location[1]]) { continue; }
			queue.add({ location, cost: cost + 1n });
		}
	}
}

function __getExit(location: number[]): Direction | null {
	for (let dir in __exits) {
		const exit = __exits[dir];
		if (exit[0] === location[0] && exit[1] === location[1]) {
			if (location.length === 2) { return +dir; }
			if (location[2] === +dir) { return +dir; }
		}
	}
	return null;
}

type TraversalCosts = utils.NumberKeyedObject<bigint>;

interface IRoom {
	name: string;
	recursive: string[][];
	mundane: string[][];
	costs: TraversalCosts[];
}

interface IDijkstraState {
	cost: bigint,
	location: number[];
}

enum Direction {
	n = 1,
	e = 2,
	s = 4,
	w = 8,
}