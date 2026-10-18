/** GitHub linguist colours for common languages; anything else gets a stable hashed hue. */
const LANGUAGE_COLORS: Record<string, string> = {
	TypeScript: '#3178c6',
	JavaScript: '#f1e05a',
	Svelte: '#ff3e00',
	Python: '#3572a5',
	HTML: '#e34c26',
	CSS: '#663399',
	Go: '#00add8',
	Rust: '#dea584',
	Java: '#b07219',
	Kotlin: '#a97bff',
	Swift: '#f05138',
	Dart: '#00b4ab',
	'C#': '#178600',
	'C++': '#f34b7d',
	C: '#555555',
	PHP: '#4f5d95',
	Ruby: '#701516',
	Shell: '#89e051',
	Vue: '#41b883',
	'Jupyter Notebook': '#da5b0b',
	Dockerfile: '#384d54',
	PLpgSQL: '#336790'
};

export function languageColor(name: string): string {
	if (LANGUAGE_COLORS[name]) return LANGUAGE_COLORS[name];
	let hash = 0;
	for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
	return `hsl(${hash % 360} 65% 60%)`;
}
