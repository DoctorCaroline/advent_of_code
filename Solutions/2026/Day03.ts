import * as utils from "../../AdventOfCodeUtils";

/** Day 3 Solution */
export function solution(rawInput: string[]): utils.Solution {

	const out = [0, 0];
	const vertices: number[][] = [];
	for (let row = 0; row < rawInput.length; row++) {
		for (let col = 0; col < rawInput[row].length; col++) {
			if (rawInput[row][col] !== "#") { continue; }
			vertices.push([+row, +col]);
		}
	}

	for (let v1 = 0; v1 < vertices.length - 1; v1++) {
		for (let v2 = v1 + 1; v2 < vertices.length; v2++) {
			const vertex1 = vertices[v1];
			const vertex2 = vertices[v2];
			const [dRow, dCol] = [vertex2[0] - vertex1[0], vertex2[1] - vertex1[1]];
			const vertex3 = [vertex1[0] + dCol, vertex1[1] - dRow];
			if (rawInput[vertex3[0]]?.[vertex3[1]] !== "#") { continue; }
			const vertex4 = [vertex3[0] + dRow, vertex3[1] + dCol];
			if (rawInput[vertex4[0]]?.[vertex4[1]] !== "#") { continue; }
			if (dRow * dCol === 0) { out[0]++; }
			out[1]++;
		}
	}

	out[0] /= 2;
	out[1] /= 2;

	return out;
}