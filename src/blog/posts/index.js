import { SeniorInquiry } from "./SeniorInquiry.jsx";

// Newest first. `slug` becomes the URL: bitanyadarge.com/blog/<slug>
export const POSTS = [
  {
    slug: "thinking-without-ai",
    title: "What happens when the AI goes away?",
    date: "2026-12-15",
    summary:
      "My senior inquiry tested whether practicing with an AI assistant changes how well students reason once it is gone.",
    cover: "/assets/blog/senior-inquiry/accuracy.png",
    Body: SeniorInquiry,
  },
];
