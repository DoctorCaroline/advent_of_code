import * as utils from "../../AdventOfCodeUtils";

/** Day 13 Solution */
export function solution(rawInput: string[]): utils.Solution {
	
	const isOpen: OpenChecker = (x: number, y: number) => {
		if (x < 0 || y < 0) { return false; }
		const decimal = x**2 + 3*x + 2*x*y + y + y*y + +rawInput[0];
		const binary = decimal.toString(2);
		return !(binary.split("").filter(val => val === "1").length % 2)
	};

	return [
		__pathfind(isOpen, [31, 39]),
		__findAll(isOpen, 50).size,
	];
}

function __pathfind(isOpen: OpenChecker, target: number[]): number {
	const visited: Set<string> = new Set();
	const queue: utils.Heap<AStarState> = new utils.Heap((a, b) => a.bestCaseSteps - b.bestCaseSteps);
	queue.add({ location: [1, 1], steps: 0, bestCaseSteps: utils._manhattanDistance([1, 1], target) });

	while (true) {
		const state = queue.pop()!;
		const locStr = state.location.join(",");
		if (visited.has(locStr)) { continue; }
		visited.add(locStr);
		
		if (state.location[0] === target[0] && state.location[1] === target[1]) { return state.steps; }

		for (const next of utils._getAdjacents(state.location)) {
			if (!isOpen(next[0], next[1])) { continue; }
			const bestCaseRemaining = utils._manhattanDistance(next, state.location);
			queue.add({
				location: next,
				steps: state.steps + 1,
				bestCaseSteps: state.steps + 1 + bestCaseRemaining,
			});
		}
	}
}

function __findAll(isOpen: OpenChecker, maxSteps: number): Set<string> {
	const visited: Set<string> = new Set();
	const queue: utils.Heap<DijkstraState> = new utils.Heap((a, b) => a.steps - b.steps);
	queue.add({ location: [1, 1], steps: 0 });

	while (queue.length) {
		const state = queue.pop()!;
		if (state.steps > maxSteps) { continue; }
		const locStr = state.location.join(",");
		if (visited.has(locStr)) { continue; }
		visited.add(locStr);

		for (const next of utils._getAdjacents(state.location)) {
			if (!isOpen(next[0], next[1])) { continue; }
			queue.add({ location: next, steps: state.steps + 1 });
		}
	}

	return visited;
}

type OpenChecker = (x: number, y: number) => boolean;

interface DijkstraState {
	location: number[];
	steps: number;
}

interface AStarState extends DijkstraState {
	bestCaseSteps: number;
}