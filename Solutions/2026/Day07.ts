import * as utils from "../../AdventOfCodeUtils";

/** Day 7 Solution */
export function solution(rawInput: string[]): utils.Solution {

	const locations: Map<string, number[]> = new Map();
	const relatives: Map<string, IRelative[]> = new Map();
	const bisections: Map<string, string[][]> = new Map();
	const extensions: Map<string, string[][]> = new Map();

	const unassignedNames: Set<string> = new Set();

	for (const direction of rawInput) {
		const locationMatch = direction.match(/^([A-Z]+) is at ([+-]?\d+,[+-]?\d+)$/);
		if (locationMatch) {
			locations.set(locationMatch[1], locationMatch[2].split(",").map(n => +n));
			continue;
		}
		const relativeMatch = direction.match(/^([A-Z]+) is ([+-]?\d+,[+-]?\d+) from ([A-Z]+)$/);
		if (relativeMatch) {
			const delta = relativeMatch[2].split(",").map(n => +n);
			const rel1 = relatives.get(relativeMatch[1]) || relatives.set(relativeMatch[1], []).get(relativeMatch[1])!;
			const rel3 = relatives.get(relativeMatch[3]) || relatives.set(relativeMatch[3], []).get(relativeMatch[3])!;
			rel1.push({ name: relativeMatch[3], delta });
			rel3.push({ name: relativeMatch[1], delta: delta.map(n => -n) } );
			unassignedNames.add(relativeMatch[1]);
			unassignedNames.add(relativeMatch[3]);
			continue;
		}
		const bisectionMatch = direction.match(/^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/);
		if (bisectionMatch) {
			const bisect1 = bisections.get(bisectionMatch[1]) || bisections.set(bisectionMatch[1], []).get(bisectionMatch[1])!;
			const extend2 = extensions.get(bisectionMatch[2]) || extensions.set(bisectionMatch[2], []).get(bisectionMatch[2])!;
			const extend3 = extensions.get(bisectionMatch[3]) || extensions.set(bisectionMatch[3], []).get(bisectionMatch[3])!;
			bisect1.push([bisectionMatch[2], bisectionMatch[3]]);
			extend2.push([bisectionMatch[3], bisectionMatch[1]]);
			extend3.push([bisectionMatch[2], bisectionMatch[1]]);
			unassignedNames.add(bisectionMatch[1]);
			unassignedNames.add(bisectionMatch[2]);
			unassignedNames.add(bisectionMatch[3]);
		}
	}

	let moreEffort = false;
	while (true) {
		const size = unassignedNames.size;
		for (const name of unassignedNames) {
			
			const location = locations.get(name);
			if (location) {
				unassignedNames.delete(name);
				continue;
			}

			const relative = relatives.get(name);
			if (relative) {
				for (const relation of relative) {
					const relLoc = locations.get(relation.name);
					if (relLoc) {
						const loc = [relation.delta[0] + relLoc[0], relation.delta[1] + relLoc[1]];
						locations.set(name, loc);
						unassignedNames.delete(name);
						continue;
					}
				}
			}

			const bisective = bisections.get(name);
			if (bisective) {
				for (const bisection of bisective) {
					const [locA, locB] = bisection.map(n => locations.get(n));
					if (locA && locB) {
						const loc = [(locA[0] + locB[0]) / 2, (locA[1] + locB[1]) / 2];
						locations.set(name, loc);
						unassignedNames.delete(name);
						continue;
					}
					if (moreEffort) {
						for (const key of bisections.keys()) {
							if (!locations.get(key)) { continue; }
							const otherBisective = bisections.get(key)!;
							for (const otherBisection of otherBisective) {
								if (otherBisection[0] === bisection[0] && otherBisection[1] === bisection[1]) {
									locations.set(name, locations.get(key)!);
									moreEffort = false;
									break;
								}
							}
							if (locations.get(name)) { break; }
						}
					}
				}
			}

			const extensive = extensions.get(name);
			if (extensive) {
				for (const extension of extensive) {
					const [locA, locB] = extension.map(n => locations.get(n));
					if (locA && locB) {
						const loc = [2 * locB[0] - locA[0], 2 * locB[1] - locB[1]];
						locations.set(name, loc);
						unassignedNames.delete(name);
					}
					if (moreEffort) {
						for (const key of extensions.keys()) {
							if (!locations.get(key)) { continue; }
							const otherExtensive = extensions.get(key)!;
							for (const otherExtension of otherExtensive) {
								if (otherExtension[0] === extension[0] && otherExtension[1] === extension[1]) {
									locations.set(name, locations.get(key)!);
									moreEffort = false;
									break;
								}
							}
							if (locations.get(name)) { break; }
						}
					}
				}
			}
		}
		if (size === unassignedNames.size) {
			if (moreEffort) { break; }
			moreEffort = true;
		}
	}

	console.log(unassignedNames.size);

	return [locations.get("SHOVEL")!, locations.get("X")!];
}

interface IRelative {
	name: string,
	delta: number[],
}