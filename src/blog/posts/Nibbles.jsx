export function Nibbles() {
  return (
    <>
      <p>
        Nibbles started with a pretty simple problem. My friends and I had an unofficial book club,
        and we spent more time deciding what to read next than actually reading. I wanted something
        that made that part easier, and also gave us one place to track what we were reading, share
        recommendations, and keep each other going.
      </p>
      <figure>
        <img
          src="/assets/projects/nibbles.png"
          alt="The Nibbles logo: a green caterpillar mascot next to the word Nibbles."
          width="1200"
          height="630"
        />
      </figure>
      <p>
        So I built it. Nibbles is a social reading tracker. You log the books you&rsquo;re reading,
        rate and review them, and join small groups called <strong>circles</strong> with your
        friends. Inside a circle you can see what everyone&rsquo;s reading and what they thought of
        it. You can try it at{" "}
        <a href="https://readnibbles.vercel.app" target="_blank" rel="noopener noreferrer">
          readnibbles.vercel.app
        </a>
        .
      </p>

      <h2>How it&rsquo;s built</h2>
      <p>
        The app is React and TypeScript on the front end, with Supabase (a Postgres database) behind
        it. Book details come from the Open Library API, and it&rsquo;s hosted on Vercel. The part
        I spent the most time on was the database rules. Your ratings should only be visible to you
        and the people in your circles, so every table has row-level security rules that decide who
        can read and write each row. Getting those rules right took more debugging than anything
        else. One rule was quietly wrong and made creating a circle fail every single time until I
        tracked it down.
      </p>

      <h2>The recommender</h2>
      <p>
        Since the whole idea came from not knowing what to read next, recommendations had to be
        good. That turned out to be the hardest part.
      </p>
      <p>
        The first problem was new users. A recommender usually learns from your ratings, but a brand
        new account has none. So Nibbles starts with a short taste quiz, and uses your answers to
        pick genres until you&rsquo;ve rated enough books. It also searches Open Library for books in
        those genres, so it can suggest things nobody on Nibbles has added yet instead of only
        recycling the same few books.
      </p>
      <p>
        For the ranking itself I went back to my data science classes. I took a public dataset of
        over 807,000 book ratings from about 43,000 readers and trained three models in Python:
        Naive Bayes, k-nearest neighbors, and a decision tree. I picked a pruned decision tree. It
        caught 79.3% of the books readers actually liked, and a small tree is easy to explain. That
        mattered to me, because every recommendation in Nibbles tells you <em>why</em> it was picked.
      </p>
      <p>
        Explaining recommendations also showed me a bug I wouldn&rsquo;t have noticed otherwise. For
        people who had only taken the quiz, the &ldquo;why&rdquo; text said things like &ldquo;because
        you rated&hellip;&rdquo; when they hadn&rsquo;t rated anything. The recommendation was fine,
        but the reason was made up. If you&rsquo;re going to show your reasoning, it has to be true.
      </p>

      <h2>Redesigning based on real use</h2>
      <p>
        Nibbles went through a lot of rounds. It got a mascot (the little green caterpillar), a
        green-and-white look, comments, profile pages, reading goals, and a slider to log how far
        you are in a book. Most of those changes came from watching how people actually used it.
      </p>
      <p>
        The landing page taught me the most. My first version had rotating examples, an animated
        dashboard, and mascots everywhere. It looked busy and kind of fake. Then I swung the other way
        and made it almost empty, which didn&rsquo;t tell anyone what the app does. The version that
        stuck is plain: one mascot that waves, a few sections that show real screens, and answers to
        the questions people actually ask.
      </p>
      <p>
        Streaks went the same way. I built a system where you could bank &ldquo;rest days&rdquo; to
        protect your streak, and it was clever but confusing. I replaced it with a simple daily
        streak: tap &ldquo;I read today&rdquo; and it counts. Simpler worked better.
      </p>

      <h2>Where it is now</h2>
      <p>
        57 people use Nibbles now, including the friends it started with. Building it taught me that
        the technical work is only half of it. The other half is noticing where people get stuck and
        being willing to throw out something you worked hard on when a simpler version is better.
      </p>
    </>
  );
}
