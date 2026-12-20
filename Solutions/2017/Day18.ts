import * as utils from "../../AdventOfCodeUtils";

/** Day 18 Solution */
export function solution(rawInput: string[]): utils.Solution {
	
	const sent: number[] = [];
	const solo = new DuetRuntime(rawInput, sent);
	solo.run();

	const out = [sent[sent.length - 1]];

	const machineQueue0: number[] = [];
	const machineQueue1: number[] = [];
	const machine0 = new DuetRuntime(rawInput, machineQueue1, machineQueue0, 0);
	const machine1 = new DuetRuntime(rawInput, machineQueue0, machineQueue1, 1);

	while (machine0.run() || machine1.run()) { continue; }
	out.push(machine1.totalSends);
	
	return out;
}

class DuetRuntime {

	public totalSends: number = 0;

	private __fns: TrueWhenDoneFunction[] = [];
	private __cursor: number = 0;
	private __registers: utils.StringKeyedObject<number> = {};
	private __sendQueue: number[];
	private __receiveQueue?: number[];

	constructor(rawInput: string[], sendQueue: number[], receiveQueue?: number[], pStart?: number) {
		this.__initializeFunctions(rawInput, pStart === undefined);
		this.__initializeRegisters(pStart);
		this.__sendQueue = sendQueue;
		this.__receiveQueue = receiveQueue;
	}

	private __initializeRegisters(pStart?: number): void {
		for (let idx = 0; idx < 26; idx++) { this.__registers[String.fromCharCode(idx + "a".charCodeAt(0))] = 0; }
		if (pStart !== undefined) { this.__registers["p"] = pStart; }
	}

	private __initializeFunctions(rawInput: string[], soloMode: boolean): void {
		for (const cmd of rawInput) {
			const parts = cmd.split(" ");
			switch (parts[0]) {

				case "snd":
					this.__fns.push(
						isNaN(+parts[1])
							? () => {
								this.__sendQueue.push(this.__registers[parts[1]]);
								this.totalSends++;
							}
							: () => {
								this.__sendQueue.push(+parts[1]);
								this.totalSends++;
							}
					);
					break;
				
				case "set":
					this.__fns.push(
						isNaN(+parts[2])
							? () => { this.__registers[parts[1]] = this.__registers[parts[2]]; }
							: () => { this.__registers[parts[1]] = +parts[2]; }
					);
					break;

				case "add":
					this.__fns.push(
						isNaN(+parts[2])
							? () => { this.__registers[parts[1]] += this.__registers[parts[2]]; }
							: () => { this.__registers[parts[1]] += +parts[2]; }
					);
					break;
				
				case "mul":
					this.__fns.push(
						isNaN(+parts[2])
							? () => { this.__registers[parts[1]] *= this.__registers[parts[2]]; }
							: () => { this.__registers[parts[1]] *= +parts[2]; }
					);
					break;

				case "mod":
					this.__fns.push(
						isNaN(+parts[2])
							? () => { this.__registers[parts[1]] = utils._mod(this.__registers[parts[1]], this.__registers[parts[2]]); }
							: () => { this.__registers[parts[1]] = utils._mod(this.__registers[parts[1]], +parts[2]); }
					);
					break;

				case "rcv":
					this.__fns.push(
						soloMode
							? () => { if (this.__registers[parts[1]] !== 0) { return true; } }
							: () => {
								if (this.__receiveQueue?.length) { this.__registers[parts[1]] = this.__receiveQueue.shift()!; }
								else { return true; }
							}
					);
					break;

				case "jgz":
					this.__fns.push(
						isNaN(+parts[1])
							? isNaN(+parts[2])
								? () => { if (this.__registers[parts[1]] > 0) { this.__cursor += this.__registers[parts[2]] - 1; } }
								: () => { if (this.__registers[parts[1]] > 0) { this.__cursor += +parts[2] - 1; } }
							: isNaN(+parts[2])
								? () => { if (+parts[1] > 0) { this.__cursor += this.__registers[parts[2]] - 1; } }
								: () => { if (+parts[1] > 0) { this.__cursor += +parts[2] - 1; } }
					)
					break;
			}
		}
	}

	public run(): boolean {
		if (this.__cursor < 0 || this.__cursor >= this.__fns.length) { return false; }
		if (this.__cursor !== 0 && this.__receiveQueue && this.__receiveQueue.length === 0) { return false; }
		while (true) {
			const done = this.__fns[this.__cursor]();
			if (!done) { this.__cursor++; }
			else { return true; }
		}
	}
}

type TrueWhenDoneFunction = () => (void | true);