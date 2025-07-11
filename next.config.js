/** @type {import('next').NextConfig} */
const nextConfig = {
	output: "standalone", // Defina explicitamente para 'standalone'

	eslint: {
		ignoreDuringBuilds: true,
	},
	typescript: {
		ignoreBuildErrors: false,
	},
	images: { unoptimized: true },
};

module.exports = nextConfig;
