import { AccuracyChart, PuzzleTry, StudySteps, UptakeDots } from "./SeniorInquiryWidgets.jsx";

const DIR = "/assets/blog/senior-inquiry";

export function SeniorInquiry() {
  return (
    <>
      <p>
        This semester I finished my Senior Inquiry (SI), the capstone research project for my
        neuroscience major at Augustana. Mine asked something I&rsquo;d been wondering about for a
        while: if you practice with AI helping you and then it gets taken away, can you still do
        the work on your own?
      </p>

      <h2>Why I wanted to study this</h2>
      <p>
        Everyone I know uses AI. My friends use it to explain readings, check homework, start
        essays, and sometimes just to get the answer. I use it too. At some point I started
        wondering what that does to us. Getting the right answer with help is one thing. Being able
        to get there by yourself later is different, and that&rsquo;s kind of the whole point of
        school.
      </p>
      <p>
        There&rsquo;s a name for handing off mental work to something outside your head:{" "}
        <strong>cognitive offloading</strong> (Risko &amp; Gilbert, 2016). A grocery list counts.
        So does asking ChatGPT to walk you through a problem. One study of high school math
        students found that practicing with AI helped while they had it, but the benefit
        didn&rsquo;t carry over once it was gone (Bastani et al., 2025).
      </p>
      <p>
        A lot of what I read was survey research, and surveys can&rsquo;t tell you whether AI
        actually causes anything. So I wanted to run a real experiment. I also wanted to see if
        some people get hit harder than others, like people who already rely on AI a lot, or
        people who get anxious when it&rsquo;s suddenly gone.
      </p>

      <h2>What I did</h2>
      <p>
        I built the study as a website so everyone got the exact same setup. 42 students signed
        up and 40 finished. The task was logic puzzles. Here&rsquo;s one from the study. Try it:
      </p>
      <PuzzleTry />
      <p>Each session went like this:</p>
      <StudySteps />
      <p>
        Going in, I expected the students who used AI to do worse on that final test. I thought
        the drop would be bigger for people who depend on AI more in everyday life, and that
        feeling anxious about losing the AI would be part of why.
      </p>
      <figure>
        <img
          src={`${DIR}/presenting.jpg`}
          alt="Bitanya pointing to her poster, Thinking Without AI: The Effects of AI Assistance on Independent Reasoning."
          loading="lazy"
          width="1200"
          height="1600"
        />
      </figure>

      <h2>What I found</h2>
      <p>The first surprise showed up before I ran any stats.</p>
      <UptakeDots />
      <p>
        <strong>Only 5 of the 19 students</strong> who had the chatbot actually used it. The
        other 14 never touched it.
      </p>
      <p>Then the accuracy. Take the AI away and see what happened on the final test.</p>
      <AccuracyChart />
      <p>
        The five students who used AI went from about <strong>63% correct</strong> during practice
        to about <strong>27%</strong> on the final test. Everyone else stayed around 89 to 90%.
        That gap was statistically significant (p = .005).
      </p>
      <p>
        I can&rsquo;t say the AI caused that drop, though. Those five students chose to use AI,
        and they were already scoring lower on the warm-up puzzles before they ever saw the
        chatbot. It makes sense that the people who were struggling would be the ones to ask for
        help. When I compared the groups the way they were randomly assigned, which is the cleaner
        test, it came out at p = .051. Just barely not significant. So my first prediction got some
        support, but not proof.
      </p>
      <p>
        My other two predictions didn&rsquo;t hold up. How much someone relies on AI in daily life
        didn&rsquo;t change how they did on the final test, and anxiety wasn&rsquo;t connected to
        either one. Response times didn&rsquo;t differ between the groups either.
      </p>

      <h2>Why did so few people use the AI?</h2>
      <p>
        Honestly, this ended up being my favorite part to think about. My best guess is the
        questionnaire. Right before the puzzles, people answered 26 questions about how much they
        rely on AI and whether they can work without it. Then they got offered a chatbot. If
        I&rsquo;d just been asked all that, I&rsquo;d probably want to prove I could do it myself
        too. In research this is called a <strong>demand characteristic</strong>: something about
        the setup tips people off to what the study is looking for, and they change how they act
        (Orne, 1962).
      </p>
      <p>
        There&rsquo;s probably a social piece too. People expect to be seen as less competent when
        they use AI (Reif et al., 2025). In a study at their own school, students might not have
        wanted to look like they needed help, even though the instructions said it was totally
        fine. Or maybe the puzzles were just easy enough. I didn&rsquo;t ask them why, so I
        can&rsquo;t know for sure.
      </p>

      <h2>What I&rsquo;d change</h2>
      <p>
        If I ran it again, I&rsquo;d make everyone in the AI group actually use it, or compare
        required and optional use. I&rsquo;d move the AI questionnaire to the end. And I&rsquo;d
        want more people and longer tests, since five AI users is a really small group.
      </p>

      <h2>What I took away</h2>
      <p>
        The five people who used AI lost more than half their accuracy once it was gone, while
        everyone else held steady. I can&rsquo;t say AI caused that. But it&rsquo;s the exact thing
        that got me curious in the first place: getting through a problem with help isn&rsquo;t the
        same as knowing how to solve it.
      </p>
      <p>
        I also learned how much a study&rsquo;s design shapes what people do in it. The
        questionnaire I added to measure AI habits may have changed the very habit I was trying to
        study.
      </p>
      <p>
        Thank you to Dr. Daniel Corts for guiding me through this, to the Department of Psychology
        and Neuroscience at Augustana, and to everyone who took part.
      </p>
      <p>
        <a href={`${DIR}/poster.pdf`} target="_blank" rel="noopener noreferrer">
          See the full poster (PDF)
        </a>
      </p>
    </>
  );
}
