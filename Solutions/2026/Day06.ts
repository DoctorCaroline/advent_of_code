import * as utils from "../../AdventOfCodeUtils";

/** Day 6 Solution */
export function solution(rawInput: string[]): utils.Solution {
	
	const nodes: utils.NumberKeyedObject<number[]> = {};

	for (const line of rawInput) {
		const match = line.match(/^(\d+)-(\d+(,\d+)*)$/)!;
		const node = +match[1];
		const neighbors = match[2].split(",").map(n => +n);
		for (const neighbor of neighbors) {
			(nodes[node] ||= []).push(neighbor);
			(nodes[neighbor] ||= []).push(node);
		}
	}

	const unassigned = { ...nodes };
	const grid: number[][] = [];
	const firstRow: number[] = [];
	const coords: utils.NumberKeyedObject<number[]> = [];

	for (const node in unassigned) {
		if (unassigned[node].length > 2) { continue; }
		__keepCoord(+node) && (coords[node] = [0, 0]);
		firstRow.push(+node);
		delete unassigned[node];
		break;
	}
	
	while (!grid.length) {
		for (const node in unassigned) {
			if (unassigned[node].length === 4 || !unassigned[node].includes(firstRow[firstRow.length - 1])) { continue; }
			__keepCoord(+node) && (coords[node] = [0, firstRow.length]);
			firstRow.push(+node);
			if (unassigned[node].length === 2) {
				grid.push(firstRow);
			}
			delete unassigned[node];
		}
	}

	while (utils._countObjectNodes(unassigned)) {
		const nextRow: number[] = [];
		const prevRow = grid[grid.length - 1];
		for (const prevNode of prevRow) {
			const neighbors = nodes[prevNode];
			for (const neighbor of neighbors) {
				if (!unassigned[neighbor]) { continue; }
				__keepCoord(neighbor) && (coords[neighbor] = [grid.length, nextRow.length]);
				nextRow.push(neighbor);
				delete unassigned[neighbor];
				break;
			}
		}
		grid.push(nextRow);
	}

	const centerCoord = Math.floor(grid.length / 2);
	const center = grid[centerCoord][centerCoord];

	// Get 1-2-3 cross products to determine flipping and scaling
	const abGrid = [coords[2][0] - coords[1][0], coords[2][1] - coords[1][1]];
	const acGrid = [coords[3][0] - coords[1][0], coords[3][1] - coords[1][1]];
	const crossPGrid = abGrid[0] * acGrid[1] - abGrid[1] * acGrid[0];
	const abTarget = [29 - 47, 59 - 30];
	const acTarget = [56 - 47, 35 - 30];
	const crossPTarget = abTarget[0] * acTarget[1] - abTarget[1] * acTarget[0];

	// If cross products have opposite sign, must flip
	if (crossPGrid * crossPTarget < 0) {
		for (const coord in coords) {
			coords[coord][0] = grid.length - coords[coord][0];
		}
	}

	// Ratio of cross products is scaling factor
	const scaling = Math.abs(crossPTarget / crossPGrid);
	for (const coord in coords) {
		coords[coord][0] *= scaling;
		coords[coord][1] *= scaling;
	}

	// Rotate the grid so that the 1-2 vectors align
	const thetaTarget = Math.atan((59 - 30) / (29 - 47));
	const thetaGrid = Math.atan((coords[2][1] - coords[1][1]) / (coords[2][0] - coords[1][0]));
	const deltaTheta = thetaTarget - thetaGrid;
	for (const coord in coords) {
		const [x, y] = coords[coord];
		coords[coord] = [
			x * Math.cos(deltaTheta) + y * Math.sin(deltaTheta),
			-x * Math.sin(deltaTheta) + y * Math.cos(deltaTheta),
		];
	}

	// Translate scaled and oriented grid so node 1 is on target
	const translation = [47 - coords[1][0], 30 - coords[1][1]];
	for (const coord in coords) {
		coords[coord] = [coords[coord][0] + translation[0], coords[coord][1] + translation[1]];
	}

	return [center, coords[2026]];
}

function __keepCoord(num: number): boolean {
	switch (num) {
		case 1:
		case 2:
		case 3:
		case 2026:
			return true;
	}
	return false;
}