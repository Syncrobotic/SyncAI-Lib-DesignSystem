const config = {
  extends: ["@commitlint/config-conventional"],
  // Dependabot's subjects are already conventional, but its bodies embed long
  // changelog/URL lines — skip its commits entirely rather than fail CI.
  ignores: [(message) => message.includes("dependabot[bot]")],
  rules: {
    // Long URLs / notes in commit bodies and footers are common and harmless;
    // release-please only parses the subject, so don't gate on line length.
    "body-max-line-length": [0, "always"],
    "footer-max-line-length": [0, "always"],
  },
};

export default config;
