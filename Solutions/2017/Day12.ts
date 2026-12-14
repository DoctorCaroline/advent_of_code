import * as utils from "../../AdventOfCodeUtils";

/** Day 12 Solution */
export function solution(rawInput: string[]): utils.Solution {

	const network: utils.NumberKeyedObject<Set<number>> = {};
	for (const line of rawInput) {
		const matches = [...line.matchAll(/\d+/g)].map(m => +m[0]);
		const node = matches[0];
		const connections = matches.slice(1);
		for (const connection of connections) {
			(network[connection] ||= new Set()).add(node);
			(network[node] ||= new Set()).add(connection);
		}
	}

	const groups: Set<number>[] = [];
	for (const node in network) {
		let alreadyNetworked = false;
		for (const group of groups) {
			if (!group.has(+node)) { continue; }
			alreadyNetworked = true;
			break;
		}
		if (alreadyNetworked) { continue; }
		groups.push(__getGroup(network, +node));
	}
	return [groups[0].size, groups.length];
}

function __getGroup(network: utils.NumberKeyedObject<Set<number>>, startingNode: number): Set<number> {
	let toSample = [startingNode];
	const visited: Set<number> = new Set();
	visited.add(startingNode);
	while (toSample.length) {
		const sampleNext: Set<number> = new Set();
		for (const node of toSample) {
			const connections = network[node];
			for (const connection of connections.values()) {
				if (visited.has(connection)) { continue; }
				sampleNext.add(connection);
				visited.add(connection);
			}
		}
		toSample = [...sampleNext.values()];
	}
	return visited;
}