import { DataAnalyticsClub } from "./DataAnalyticsClub.jsx";
import { Nibbles } from "./Nibbles.jsx";
import { SeniorInquiry } from "./SeniorInquiry.jsx";

// Newest first. `slug` becomes the URL: bitanyadarge.com/journal/<slug>
export const POSTS = [
  {
    slug: "thinking-without-ai",
    title: "What happens when the AI goes away?",
    topic: "Research",
    summary:
      "My neuroscience SI: if you practice with AI and then lose it, can you still solve the problems on your own?",
    cover: "/assets/journal/senior-inquiry/cover.jpg",
    Body: SeniorInquiry,
  },
  {
    slug: "starting-the-data-analytics-club",
    title: "Starting Augustana's first Data Analytics Club",
    topic: "Leadership",
    summary:
      "Augustana had no club for data students, so I started one. It grew to about 140 members, won Best Insight at DataFest, and now belongs to a new board.",
    cover: "/assets/involvement/dac-datafest-award.jpg",
    Body: DataAnalyticsClub,
  },
  {
    slug: "building-nibbles",
    title: "Building Nibbles, a reading app for my friends",
    topic: "Project",
    summary:
      "My friends spent more time picking books than reading them, so I built an app with circles, streaks and a recommender that explains itself.",
    cover: "/assets/projects/nibbles.png",
    Body: Nibbles,
  },
];
