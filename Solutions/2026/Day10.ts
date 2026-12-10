import * as utils from "../../AdventOfCodeUtils";

/** Day 10 Solution */
export function solution(rawInput: string[]): utils.Solution {

	const regions: string[][][] = [];
	let parsedRegion: string[][] = [];
	regions.push(parsedRegion);

	for (const line of rawInput) {
		if (line === "") {
			parsedRegion = [];
			regions.push(parsedRegion);
			continue;
		}
		parsedRegion.push(line.split(""));
	}

	const subregions = regions.map(region => {
		const subs: string[][][] = [];
		const divisions = [];
		for (const col in region[0]) {
			if (!region.every(row => row[col] === "#")) { continue; }
			divisions.push(+col); 
		}

		for (let idx = 0; idx < divisions.length - 1; idx++) {
			const [start, end] = divisions.slice(idx, idx + 2);
			subs.push(region.map(row => row.slice(start, end + 1)));
		}

		return subs;
	});

	const products = [1, 1];
	for (const block of subregions) {
		let sum = 0;
		for (const subregion of block) { sum += __pathfind(subregion); }
		products[0] *= sum;
	}

	for (const idx in regions) {
		const path = __broadcastPathfind(regions[idx], subregions[idx].length);
		products[1] *= path;
	}

	return products;
}

function __pathfind(subregion: string[][]): number {
	const robot = __findRobots(subregion)[0];
	__labelDistances(subregion);
	return __bestCaseStepsRemaining(subregion, [robot]);
}

function __broadcastPathfind(region: string[][], subregions: number): number {
	const robots = __findRobots(region, subregions);
	__labelDistances(region);
	const queue: utils.Heap<IBroadcastQueueState> = new utils.Heap((a, b) => a.bestCase - b.bestCase);
	const state: IBroadcastQueueState = {
		cost: 0,
		bestCase: __bestCaseStepsRemaining(region, robots),
		robots
	};
	queue.add(state);
	const visited: Set<string> = new Set();
	while (true) {
		const state = queue.pop()!;
		if (state.bestCase === state.cost) { return state.cost; }
		const robotsStr = JSON.stringify(state.robots);
		if (visited.has(robotsStr)) { continue; }
		visited.add(robotsStr);
		for (const direction of utils._getAdjacents([0, 0])) {
			const nextRobots = state.robots.map(robot => [...robot]);
			for (const robot of nextRobots) {
				const target = [robot[0] + direction[0], robot[1] + direction[1]];
				if (region[target[0]][target[1]] === "#") { continue; }
				robot[0] = target[0];
				robot[1] = target[1];
			}
			const bestCase = __bestCaseStepsRemaining(region, nextRobots);
			const newCost = state.cost + 1;
			const newState = {
				cost: newCost,
				bestCase: bestCase + newCost,
				robots: nextRobots,
			};
			queue.add(newState);
		}
	}
}

function __findRobots(region: string[][], stopAfter: number = 1): number[][] {
	const robots: number[][] = [];
	for (const row in region) {
		for (const col in region[row]) {
			if (region[row][col] !== "@") { continue; }
			robots.push([+row, +col]);
			if (robots.length === stopAfter) { return robots; }
		}
	}
	throw new Error("There's a missing robot!");
}

function __labelDistances(region: string[][]): void {
	const locations: number[][] = [];
	for (const row in region) {
		for (const col in region[row]) {
			if (region[row][col] !== "S") { continue; }
			locations.push([+row, +col]);
			region[row][col] = "0";
		}
	}
	while (locations.length) {
		const [row, col] = locations.pop()!;
		const value = +region[row][col];
		for (const neighborXY of utils._getAdjacents([row, col])) {
			const neighbor = region[neighborXY[0]][neighborXY[1]];
			if (!isNaN(+neighbor)) { continue; }
			if (neighbor === "#") { continue; }
			region[neighborXY[0]][neighborXY[1]] = (+value + 1) + "";
			locations.push(neighborXY);
		}
	}
}

function __bestCaseStepsRemaining(region: string[][], robots: number[][]): number {
	let max = 0;
	for (const robot of robots) { max = Math.max(max, +region[robot[0]][robot[1]]); }
	return max;
}

interface IBroadcastQueueState {
	cost: number;
	bestCase: number;
	robots: number[][];
}