import styles from "../Blog.module.css";

const DIR = "/assets/blog/senior-inquiry";

export function SeniorInquiry() {
  return (
    <>
      <p>
        For my Senior Inquiry in psychology at Augustana College, I ran an experiment on a question
        I kept coming back to: when students practice with an AI assistant and then lose it, can
        they still solve the problems on their own?
      </p>

      <h2>Why I wanted to study this</h2>
      <p>
        AI is everywhere in college now. Classmates use it to explain readings, check their work,
        brainstorm, and sometimes just get the answer. I use it too. The more I saw it, the more I
        wanted to know what it was doing to us. Getting the right answer with help is one thing.
        Learning how to get there yourself is another, and that second part is what school is
        supposed to build.
      </p>
      <p>
        Psychologists call handing mental work to an outside tool <strong>cognitive offloading</strong>{" "}
        (Risko &amp; Gilbert, 2016). Writing a grocery list is offloading. So is asking a chatbot to
        work through a logic problem. Earlier research suggested AI can raise performance while it
        is available and still leave people worse off once it is taken away (Bastani et al., 2025).
        A lot of that work was correlational, though, so I wanted to run a controlled experiment.
        I also wanted to know whether some students are more affected than others, like people who
        already lean on AI heavily, or who get anxious when it disappears.
      </p>

      <h2>What I did</h2>
      <p>
        I built the study as a website so every participant got the same experience. Forty-two
        undergraduates signed up and 40 completed it. Each person solved short logic puzzles like
        this one:
      </p>
      <blockquote>
        Place four students, A, B, C and D, in line from first to fourth. A is before C. C is
        before B. D is immediately after B. Which order is correct?
      </blockquote>
      <p>The session had four parts:</p>
      <ol>
        <li>
          A questionnaire on how much they rely on AI day to day (a 26-item AI dependence scale
          from Wu et al., 2026).
        </li>
        <li>Three baseline puzzles on their own, with worked solutions afterward.</li>
        <li>
          Six practice puzzles. Half the students, chosen at random, had a chatbot (Gemini) built
          into the page that they could use however they wanted. The other half had no AI.
        </li>
        <li>
          A short anxiety check, then three new puzzles with no AI for anyone. This was the real
          test.
        </li>
      </ol>
      <p>I predicted three things:</p>
      <ul>
        <li>Students who used AI would do worse on the final test once it was gone.</li>
        <li>That drop would be bigger for students who depend on AI more in daily life.</li>
        <li>
          For AI users, losing the assistant would raise anxiety, and that anxiety would help
          explain the drop.
        </li>
      </ul>

      <h2>What I found</h2>
      <p>The first surprise came before any statistics.</p>
      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statValue}>5 of 19</span>
          <span className={styles.statLabel}>students with AI access used it</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>63% → 27%</span>
          <span className={styles.statLabel}>AI users&rsquo; accuracy, practice to final test</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>90% → 89%</span>
          <span className={styles.statLabel}>everyone else, practice to final test</span>
        </div>
      </div>
      <p>
        Most students who could use the chatbot never opened it. The five who did dropped from
        about 63% correct during practice to about 27% once the AI was removed. Everyone else
        stayed close to 90%. That difference was statistically significant (F(1, 38) = 8.81,
        p = .005).
      </p>
      <figure>
        <img
          src={`${DIR}/accuracy.png`}
          alt="Line chart of mean accuracy. Students who did not use AI stay near 89% from practice to the final test. Students who used AI fall from about 63% to about 27%."
          loading="lazy"
        />
        <figcaption>
          Mean accuracy in the practice and final phases, split by whether students actually used
          the AI. Error bars show ±1 standard error.
        </figcaption>
      </figure>
      <p>
        That fits my first prediction, but I have to be careful with it. Those five students chose
        to use AI, and they were already scoring lower on the baseline puzzles before they had any
        access to it. Students who were struggling may simply have been the ones who reached for
        help. When I compared the two groups as they were randomly assigned, which is the fair
        causal test, the difference just missed significance (p = .051). So the result supports my
        first hypothesis tentatively. It does not prove AI caused the drop.
      </p>
      <p>
        The other two predictions were not supported. How much students depend on AI in daily
        life did not change how they did on the final test, and anxiety was not linked to
        dependence or to final scores. Response times did not differ between groups either.
      </p>

      <h2>Why did so few people use the AI?</h2>
      <p>
        This turned out to be the most interesting part of the project for me. My best guess is
        the questionnaire. Before the puzzles, students answered 26 questions about how much they
        rely on AI and whether they struggle to work without it. Right after reflecting on that,
        they were offered a chatbot. Some may have figured the study was judging their dependence
        and decided to prove they could do it alone. Psychologists call this a{" "}
        <strong>demand characteristic</strong>: something in the setup hints at what the
        researcher is looking for and changes how people act (Orne, 1962).
      </p>
      <p>
        There may also be a social side. Research has found that people expect to be judged as
        less competent when they use AI (Reif et al., 2025). In a supervised study at their own
        college, students may not have wanted to look like they needed help, even though the
        instructions said it was fine. Some probably just found the puzzles easy enough. I did not
        measure their reasons, so I can only guess.
      </p>

      <h2>What I would do differently</h2>
      <ul>
        <li>
          Require everyone in the AI group to use it, or compare required and optional use, so
          the groups really differ.
        </li>
        <li>Move the AI dependence questionnaire to the end, or test both orders.</li>
        <li>Recruit more students and use longer tests to get more reliable estimates.</li>
      </ul>

      <h2>What I took away</h2>
      <p>
        The small group that did use AI saw their accuracy fall by more than half once it was
        gone, while everyone else held steady. I cannot say AI caused that. It still lines up
        with the worry that pushed me to do this study: getting through a problem with help is
        not the same as learning to solve it. I also learned how much the design of a study
        shapes what people do in it. A questionnaire I added to measure behavior may have changed
        the behavior I was trying to measure.
      </p>
      <p>
        Thank you to Dr. Daniel Corts for guiding me through this project, to the Department of
        Psychology and Neuroscience at Augustana, and to every student who took part.
      </p>
      <p>
        <a href={`${DIR}/poster.pdf`} target="_blank" rel="noopener noreferrer">
          View the full poster (PDF)
        </a>
      </p>
    </>
  );
}
