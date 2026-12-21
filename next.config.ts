import type { NextConfig } from "next";
const config: NextConfig = {
  distDir: process.env.STUDY_CHECK === "1" ? ".next-check" : ".next",
  devIndicators: false,
  outputFileTracingIncludes: {
    "/*": [
      "./specs/001-practice-quizzes/prompt*.txt",
      "./specs/001-practice-quizzes/de-mau.md",
    ],
  },
};
export default config;
