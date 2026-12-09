import * as utils from "../../AdventOfCodeUtils";

const __identityPattern = /^([A-Z]+) equals ([A-Z]+)$/;
const __locationPattern = /^([A-Z]+) is at ([+-]?\d+,[+-]?\d+)$/;
const __relativePattern = /^([A-Z]+) is ([+-]?\d+,[+-]?\d+) from ([A-Z]+)$/;
const __bisectionPattern = /^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/;

/** Day 7 Solution */
export function solution(rawInput: string[]): utils.Solution {

	__addImplicitRelationships(rawInput);

	const identities: Map<string, string[]> = new Map();
	const locations: Map<string, number[]> = new Map();
	const relatives: Map<string, IRelative[]> = new Map();
	const bisections: Map<string, string[][]> = new Map();
	const extensions: Map<string, string[][]> = new Map();

	const unassignedNames: Set<string> = new Set();

	for (const direction of rawInput) {

		const identityMatch = direction.match(__identityPattern);
		if (identityMatch) {
			const id1 = identities.get(identityMatch[1]) || [];
			if (!id1.includes(identityMatch[2])) { id1.push(identityMatch[2]); }
			identities.set(identityMatch[1], id1);

			const id2 = identities.get(identityMatch[2]) || [];
			if (!id2.includes(identityMatch[1])) { id2.push(identityMatch[1]); }
			identities.set(identityMatch[2], id2);
		}

		const locationMatch = direction.match(__locationPattern);
		if (locationMatch) {
			locations.set(locationMatch[1], locationMatch[2].split(",").map(n => +n));
			continue;
		}
		const relativeMatch = direction.match(__relativePattern);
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
		const bisectionMatch = direction.match(__bisectionPattern);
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

	while (true) {
		const size = unassignedNames.size;
		for (const name of unassignedNames) {
			
			const location = locations.get(name);
			if (location) {
				unassignedNames.delete(name);
				continue;
			}

			const identity = identities.get(name);
			if (identity) {
				for (const id of identity) {
					const idLoc = locations.get(id);
					if (idLoc) {
						locations.set(name, idLoc);
						unassignedNames.delete(name);
						continue;
					}
				}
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
				}
			}

			const extensive = extensions.get(name);
			if (extensive) {
				for (const extension of extensive) {
					const [locA, locB] = extension.map(n => locations.get(n));
					if (locA && locB) {
						const loc = [2 * locB[0] - locA[0], 2 * locB[1] - locA[1]];
						locations.set(name, loc);
						unassignedNames.delete(name);
					}
				}
			}
		}
		if (size === unassignedNames.size) { break; }
	}

	return [locations.get("SHOVEL")!, locations.get("X")!];
}

function __addImplicitRelationships(rawInput: string[]): void {
	__normalizeRelatives(rawInput);
	__addRedundantBisections(rawInput);
	__addRedundantExtensions(rawInput);
	__addRedundantRelationsAndProjectedBisections(rawInput);
}

function __normalizeRelatives(rawInput: string[]): void {
	for (let idx = 0; idx < rawInput.length; idx++) {
		const relativeMatch = rawInput[idx].match(__relativePattern);
		if (!relativeMatch || relativeMatch[2].startsWith("+")) { continue; }
		const delta = relativeMatch[2].split(",").map(n => -(+n));
		const newRule = `${relativeMatch[3]} is ${delta} from ${relativeMatch[1]}`;
		rawInput[idx] = newRule;
	}
}

function __addRedundantBisections(rawInput: string[]): void {
	for (let idxA = 0; idxA < rawInput.length - 1; idxA++) {
		const bisectionMatchA = rawInput[idxA].match(__bisectionPattern);
		if (!bisectionMatchA) { continue; }
		for (let idxB = idxA + 1; idxB < rawInput.length; idxB++) {
			const bisectionMatchB = rawInput[idxB].match(__bisectionPattern);
			if (!bisectionMatchB) { continue; }
			const endsA = bisectionMatchA.slice(2, 4).sort();
			const endsB = bisectionMatchB.slice(2, 4).sort();
			if (endsA[0] !== endsB[0] || endsA[1] !== endsB[1]) { continue; }
			rawInput.push(bisectionMatchA[1] + " equals " + bisectionMatchB[1]);
		}
	}
}

function __addRedundantExtensions(rawInput: string[]): void {
	for (let idxA = 0; idxA < rawInput.length - 1; idxA++) {
		const bisectionMatchA = rawInput[idxA].match(__bisectionPattern);
		if (!bisectionMatchA) { continue; }
		for (let idxB = idxA + 1; idxB < rawInput.length; idxB++) {
			const bisectionMatchB = rawInput[idxB].match(__bisectionPattern);
			if (!bisectionMatchB) { continue; }
			if (bisectionMatchA[1] !== bisectionMatchB[1]) { continue; }
			const sliceA = bisectionMatchA.slice(2, 4);
			const sliceB = bisectionMatchB.slice(2, 4);
			const pair: string[] = [];
			sliceA.forEach(el => !sliceB.includes(el) && pair.push(el));
			sliceB.forEach(el => !sliceA.includes(el) && pair.push(el));
			if (pair.length !== 2) { continue; }
			rawInput.push(pair[0] + " equals " + pair[1]);
		}
	}
}

function __addRedundantRelationsAndProjectedBisections(rawInput: string[]): void {
	const relativesOnly = rawInput.map(line => line.match(__relativePattern)).filter(Boolean).map(match => [...match!].slice(1, 4)) as string[][];
	for (const idx in relativesOnly) {
		while (relativesOnly[idx][1].includes("+")) { relativesOnly[idx][1] = relativesOnly[idx][1].replace("+", ""); } 
	}
	relativesOnly.sort((a, b) => a[1].localeCompare(b[1]));
	for (let idxA = 0; idxA < relativesOnly.length - 1; idxA++) {
		const idxB = idxA + 1;
		if (relativesOnly[idxA][1] !== relativesOnly[idxB][1]) { continue; }
		if (relativesOnly[idxA][0] !== relativesOnly[idxB][0] && relativesOnly[idxA][2] === relativesOnly[idxB][2]) {
			rawInput.push(relativesOnly[idxA][0] + " equals " + relativesOnly[idxB][0]);
		}
		if (relativesOnly[idxA][0] === relativesOnly[idxB][0] && relativesOnly[idxA][2] !== relativesOnly[idxB][2]) {
			rawInput.push(relativesOnly[idxA][2] + " equals " + relativesOnly[idxB][2]);
		}
		if (relativesOnly[idxA][0] !== relativesOnly[idxB][0] && relativesOnly[idxA][2] !== relativesOnly[idxB][2]) {
			__tryAddProjectedBisection(rawInput, relativesOnly[idxA], relativesOnly[idxB]);
		}
	}
}

function __tryAddProjectedBisection(rawInput: string[], relA: string[], relB: string[]): void {
	const bisectionsOnly = rawInput.map(line => line.match(__bisectionPattern)).filter(Boolean).map(match => [...match!].slice(1, 4)) as string[][];
	for (const bisectionA of bisectionsOnly) {
		if (!bisectionA.slice(1).includes(relA[0]) || !bisectionA.slice(1).includes(relB[0])) { continue; }
		for (const bisectionB of bisectionsOnly) {
			if (!bisectionB.slice(1).includes(relA[2]) || !bisectionB.slice(1).includes(relB[2])) { continue; }
			rawInput.push(`${bisectionA[0]} is ${relB[1]} from ${bisectionB[0]}`);
		}
	}
}

interface IRelative {
	name: string,
	delta: number[],
}