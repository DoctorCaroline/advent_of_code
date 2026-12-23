import * as utils from "../../AdventOfCodeUtils";

/** Day 20 Solution */
export function solution(rawInput: string[]): utils.Solution {
	
	const particles: IParticle[] = [];

	for (const lineNo in rawInput) {
		const numbers = rawInput[lineNo].matchAll(/-?\d+/g);
		const pos: number[] = [];
		const vel: number[] = [];
		const acc: number[] = [];
		for (const num of numbers) {
			if (pos.length < 3) { pos.push(+num[0]); }
			else if (vel.length < 3) { vel.push(+num[0]); }
			else { acc.push(+num[0]); }
		}
		particles.push(__interpolate(+lineNo, pos, vel, acc));
	}

	particles.sort(__compareLongTermCloseness);
	const closestLongTerm = particles[0].id;

	const collisions: number[][] = [];
	for (let idxA = 0; idxA < particles.length - 1; idxA++) {
		for (let idxB = idxA + 1; idxB < particles.length; idxB++) {
			const collision = __findCollision(particles[idxA], particles[idxB]);
			if (collision) { collisions.push(collision); }
		}
	}
	collisions.sort(__compareTimeAndPlace);
	const collided = __getCollidedParticles(collisions);
	const remaining = particles.length - collided.size;
	
	return [closestLongTerm, remaining];
}

function __interpolate(id: number, pos: number[], vel: number[], acc: number[]): IParticle {
	
	const abcs: number[][] = [];
	for (const axis of [0, 1, 2]) {
		const abc: number[] = [
			acc[axis] / 2,
			vel[axis] + acc[axis] / 2,
			pos[axis],
		];
		abcs.push(abc);
	}

	const posFns: PositionFunction[] = [];
	for (const abc of abcs) {
		posFns.push((time: number) => abc[2] + abc[1] * time + abc[0] * time ** 2);
	}

	const [xABC] = abcs;
	const [xT, yT, zT] = posFns;

	return { id, pos, vel, acc, xABC, xT, yT, zT };
}

function __findCollision(partA: IParticle, partB: IParticle): number[] | null {
	const [a, b, c] = partA.xABC.map((val, idx) => val - partB.xABC[idx]);
	if (a === 0) {
		const time = -c / b;
		if (time < 0 || Math.round(time) !== time) { return null; }
		if (partA.yT(time) !== partB.yT(time)) { return null; }
		if (partA.zT(time) !== partB.zT(time)) { return null; }
		return [time, partA.xT(time), partA.yT(time), partA.zT(time), partA.id, partB.id];
	}
	const discriminant = b ** 2 - 4 * a * c;
	if (discriminant < 0) { return null; }
	for (const plusMinus of [-1, 1]) {
		const time = (-b + plusMinus * Math.sqrt(discriminant)) / (2 * a);
		if (time < 0 || Math.round(time) !== time) { continue; }
		if (partA.yT(time) !== partB.yT(time)) { continue; }
		if (partA.zT(time) !== partB.zT(time)) { continue; }
		return [time, partA.xT(time), partA.yT(time), partA.zT(time), partA.id, partB.id];
	}
	return null;
}

function __getCollidedParticles(collisions: number[][]): Set<number> {
	let currentTimeAndPlace: number[] = [];
	const currentParticles: Set<number> = new Set();
	const collided: Set<number> = new Set();
	for (let idx = 0; idx < collisions.length; idx++) {
		const thisTimeAndPlace = collisions[idx].slice(0, 4);
		if (thisTimeAndPlace.some((val, idx) => val !== currentTimeAndPlace[idx])) {
			if (currentParticles.size > 1) {
				currentParticles.forEach(particle => collided.add(particle));
			}
			currentTimeAndPlace = thisTimeAndPlace;
			currentParticles.clear();
		}
		for (const particle of collisions[idx].slice(4)) {
			if (collided.has(particle)) { continue; }
			currentParticles.add(particle);
		}
	}
	if (currentParticles.size > 1) {
		currentParticles.forEach(particle => collided.add(particle));
	}
	return collided;
}

function __compareLongTermCloseness(a: IParticle, b: IParticle): number {
	const accA = utils._oneNorm(a.acc);
	const accB = utils._oneNorm(b.acc);
	if (accA !== accB) { return accA - accB; }
	return utils._oneNorm(a.vel) - utils._oneNorm(b.vel);
}

function __compareTimeAndPlace(a: number[], b: number[]): number {
	for (let idx = 0; idx < 4; idx++) {
		if (a[idx] !== b[idx]) { return a[idx] - b[idx]; }
	}
	return 0;
}

type PositionFunction = (time: number) => number;

interface IParticle {
	id: number;
	pos: number[],
	vel: number[],
	acc: number[],
	xABC: number[];
	xT: PositionFunction;
	yT: PositionFunction;
	zT: PositionFunction;
}