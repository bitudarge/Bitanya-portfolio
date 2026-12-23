import posts from "./posts.json";
import { DataAnalyticsClub } from "./DataAnalyticsClub.jsx";
import { Nibbles } from "./Nibbles.jsx";
import { SeniorInquiry } from "./SeniorInquiry.jsx";

const BODIES = {
  "thinking-without-ai": SeniorInquiry,
  "starting-the-data-analytics-club": DataAnalyticsClub,
  "building-nibbles": Nibbles,
};

// posts.json is newest first. `slug` becomes the URL: bitanyadarge.com/journal/<slug>
export const POSTS = posts.map((post) => ({ ...post, Body: BODIES[post.slug] }));
