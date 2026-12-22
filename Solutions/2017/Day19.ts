import * as utils from "../../AdventOfCodeUtils";

/** Day 19 Solution */
export function solution(rawInput: string[]): utils.Solution {

	const map: string[][] = [];
	for (const line of rawInput) { map.push(line.split("")); }

	const pos = [0, 0];
	let dir = [1, 0];
	let steps = 1;
	for (const col in map[0]) {
		if (map[0][col] === " ") { continue; }
		pos[1] = +col;
		break;
	}
	
	const letters: string[] = [];
	while (true) {
		pos[0] += dir[0];
		pos[1] += dir[1];
		const current = map[pos[0]][pos[1]];
		if (current === " ") { break; }
		steps++;

		switch (current) {
			case "|":
			case "-":
				continue; // with while loop
			case "+":
				break; // from switch case
			default:
				letters.push(current);
				continue;
		}

		const turnLeft = [-1 * dir[1], dir[0]];
		const turnRight = [dir[1], -1 * dir[0]];
		const dontMatchChars = (turnLeft[0] === 0) ? "| " : "- ";
		const leftChar = map[pos[0] + turnLeft[0]][pos[1] + turnLeft[1]];
		dir = (dontMatchChars.includes(leftChar))
			? turnRight
			: turnLeft;
	}

	return [letters.join(""), steps];
}