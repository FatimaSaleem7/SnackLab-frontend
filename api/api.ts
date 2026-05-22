// ======================================================
// api/api.ts
// SnackLab API Configuration
// ======================================================

// TRUE  = Local Flask Backend
// FALSE = Live Cloud Backend
const IS_LOCAL = true;

// ======================================================
// LOCAL BACKEND URL
// Your PC WiFi IPv4 Address
// ======================================================

const LOCAL_URL =
  "http://10.0.2.2:5001/snacklab123-b9e65/us-central1/snacklab";

// ======================================================
// LIVE DEPLOYED CLOUD URL
// ======================================================

const PROD_URL =
  "https://snacklab-mvnves2p6q-uc.a.run.app";

// ======================================================
export const API_BASE_URL =
  'https://snacklab-mvnves2p6q-uc.a.run.app';

export const API_TIMEOUT = 10000;

// ======================================================
// Generic API Fetch Function
// ======================================================

export async function apiFetch(
  path: string,
  options: RequestInit = {}
) {
  const controller = new AbortController();

  const timeoutId = setTimeout(
    () => controller.abort(),
    API_TIMEOUT
  );

  try {

    const response = await fetch(
      `${API_BASE_URL}${path}`,
      {
        ...options,

        headers: {
          "Content-Type": "application/json",
          ...(options.headers || {}),
        },

        signal: controller.signal,
      }
    );

    clearTimeout(timeoutId);

    if (!response.ok) {

      const errorText = await response.text();

      throw new Error(
        `HTTP ${response.status}: ${errorText}`
      );
    }

    return await response.json();

  } catch (error: any) {

    clearTimeout(timeoutId);

    if (error.name === "AbortError") {

      throw new Error(
        "Request timed out. Backend may be offline."
      );
    }

    console.log("API ERROR:", error);

    throw error;
  }
}

// ======================================================
// API ENDPOINT HELPERS
// ======================================================

export const API_ENDPOINTS = {

  SCORE_SNACK:
    "/score-snack",

  EXPLAIN_INGREDIENT:
    "/explain-ingredient",

  SUGGEST_MISSION:
    "/suggest-mission",

    GEMINI_MISSION:
    "/gemini-mission",

  GEMINI_INGREDIENT:
    "/gemini-ingredient",

  GEMINI_FEEDBACK:
    "/gemini-feedback",

  GOAL_BFS:
    "/goal-bfs",

  GOAL_ASTAR:
    "/goal-astar",
  
};
