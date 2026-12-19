import { DataAnalyticsClub } from "./DataAnalyticsClub.jsx";
import { Nibbles } from "./Nibbles.jsx";
import { SeniorInquiry } from "./SeniorInquiry.jsx";

// Newest first. `slug` becomes the URL: bitanyadarge.com/blog/<slug>
export const POSTS = [
  {
    slug: "starting-the-data-analytics-club",
    title: "Starting Augustana's first Data Analytics Club",
    summary:
      "There was nowhere for data students to grow outside of class, so I started a club. Two years later it has about 140 members and a DataFest award.",
    cover: "/assets/blog/data-analytics-club/cover.jpg",
    Body: DataAnalyticsClub,
  },
  {
    slug: "building-nibbles",
    title: "Building Nibbles, a reading app for my friends",
    summary:
      "My friends spent more time picking books than reading them, so I built an app with circles, streaks and a recommender that explains itself.",
    cover: "/assets/projects/nibbles.png",
    Body: Nibbles,
  },
  {
    slug: "thinking-without-ai",
    title: "What happens when the AI goes away?",
    summary:
      "My neuroscience SI: if you practice with AI and then lose it, can you still solve the problems on your own?",
    cover: "/assets/blog/senior-inquiry/cover.jpg",
    Body: SeniorInquiry,
  },
];
