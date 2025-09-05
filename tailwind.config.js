/** @type {import('tailwindcss').Config} */
module.exports = {
	content: ["./app/**/*.{js,jsx,ts,tsx}"],
	presets: [require("nativewind/preset")],
	theme: {
		extend: {
			colors: {
				primary: {
					50: "#eff6ff",
					500: "#3b82f6",
					600: "#2563eb",
					700: "#1d4ed8",
				},
				background: "#F7F9FD",
				"background-dark": "#0D1F51",
				"light-gray": "#777995",
				"accent-blue": "#0667F3",
				"accent-pink": "#EE03F7",
			},
		},
	},
	plugins: [],
};
