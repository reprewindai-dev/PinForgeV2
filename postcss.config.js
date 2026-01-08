/**
 * PostCSS configuration.  Tailwind CSS uses PostCSS under the hood to
 * transform our utility classes into actual CSS.  Autoprefixer is
 * included by default to ensure cross‑browser compatibility.
 */
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};