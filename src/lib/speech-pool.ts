const LINES = [
  "I compile, therefore I am.",
  "It works on my machine.",
  "Have you tried turning it off and on again?",
  "Merge conflict? Not on my watch.",
  "Segfaults are just unexpected features.",
  "There is no place like 127.0.0.1.",
  "sudo make me a sandwich.",
  "I put the 'pro' in prototype.",
  "Works in dev, ships in prod.",
  "git commit -m 'stuff'.",
  "Tabs or spaces? Yes.",
  "One more coffee and I am done.",
  "Ship it, then fix it.",
  "README: TBD.",
  "It is not a bug, it is a feature.",
  "Latency is just patience.",
  "Cache me if you can.",
  "Hello, world, again.",
  "I dream in JSON.",
  "No tests, no worries. (Kidding.)",
  "Refactor later.",
  "Deploy on Friday? Bold.",
  "The cloud is just someone else's computer.",
  "Logs or it did not happen.",
  "Indentation matters.",
  "Keep calm and console.log.",
  "Zero downtime, zero sleep.",
  "It compiled, so it must be right.",
  "Edge cases are my cardio.",
  "I speak fluent semicolon.",
];

let lastIndex = -1;

export function randomSpeechLine(): string {
  let index = Math.floor(Math.random() * LINES.length);
  if (LINES.length > 1 && index === lastIndex) {
    index = (index + 1) % LINES.length;
  }
  lastIndex = index;
  return LINES[index];
}

export function speechLineCount(): number {
  return LINES.length;
}
