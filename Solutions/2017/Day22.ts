import * as utils from "../../AdventOfCodeUtils";

/** Day 22 Solution */
export function solution(rawInput: string[]): utils.Solution {
	return [
		__iterate(rawInput, 10000, 2),
		__iterate(rawInput, 10000000, 1),
	];
}

function __iterate(rawInput: string[], iterations: number, statesToJump: number): number {

	const map: utils.NumberKeyedObject<utils.NumberKeyedObject<InfectionState>> = {};

	for (let row = 0; row < rawInput.length; row++) {
		for (let col = 0; col < rawInput[row].length; col++) {
			if (rawInput[row][col] === "#") {
				(map[row] ||= {})[col] = InfectionState.infected;
			}
		}
	}

	const loc = [Math.floor(rawInput.length / 2), Math.floor(rawInput[0].length / 2)];
	let dir = [-1, 0];

	let infections = 0;
	for (let _ = 0; _ < iterations; _++) {
		const state = map[loc[0]]?.[loc[1]] ?? InfectionState.clean;
		switch (state) {
			case InfectionState.clean:
				dir = [-dir[1], dir[0]];
				break;
			case InfectionState.infected:
				dir = [dir[1], -dir[0]];
				break;
			case InfectionState.flagged:
				dir = [-dir[0], -dir[1]];
		}
		const newState = (state + statesToJump) % 4;
		if (newState === InfectionState.infected) { infections++; }
		(map[loc[0]] ||= {})[loc[1]] = newState;
		loc[0] += dir[0];
		loc[1] += dir[1];
	}

	return infections
}

enum InfectionState {
	clean = 0,
	weakened = 1,
	infected = 2,
	flagged = 3,
}