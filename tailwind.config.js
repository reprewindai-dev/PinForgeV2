/**
 * Tailwind CSS configuration file.  This file tells Tailwind where to
 * scan for classes and exposes a few customisation options.  The
 * `content` array must include any files that contain Tailwind
 * classes so that unused classes can be purged during production
 * builds.
 */
export default {
  content: [
    './index.html',
    './App.jsx',
    './main.jsx',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};