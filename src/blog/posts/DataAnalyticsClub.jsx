const DIR = "/assets/blog/data-analytics-club";

export function DataAnalyticsClub() {
  return (
    <>
      <p>
        When I started looking around Augustana for something that helped data science and data
        analytics students grow outside of class, I couldn&rsquo;t find it. There were classes, but
        there wasn&rsquo;t a group that took data students to career fairs, conferences, or
        competitions made for people like us. There also wasn&rsquo;t a good way for us to just be
        together. So I decided to start one.
      </p>
      <figure>
        <img
          src={`${DIR}/cover.jpg`}
          alt="A group of Data Analytics Club members in a classroom in front of a projector screen showing the club's name."
          width="1400"
          height="867"
        />
      </figure>

      <h2>Getting it started</h2>
      <p>
        The Data Analytics Club became official in fall 2025. I didn&rsquo;t do it alone. The data
        department backed it from the start, and my advisor sent emails to students in the major to
        spread the word. My first members were people who were curious: friends, classmates in the
        major, and anyone who heard about it and wanted in.
      </p>
      <p>
        We kicked things off with a launch event where we introduced the club to students and
        explained what we wanted it to be. Our mission was simple. Help people build confidence with
        data tools, and do it in a community where everyone learns together, no matter their major.
      </p>
      <figure>
        <img
          src={`${DIR}/first-event.jpg`}
          alt="Students grabbing pizza at one of the club's first events."
          width="1008"
          height="625"
        />
        <figcaption>One of our first events. Food helps.</figcaption>
      </figure>

      <h2>Year one</h2>
      <p>
        In our first year we ran workshops on SQL, Python, and AI, held resume sessions, and brought
        in guest speakers from companies like Meta and John Deere. We also ran our own campus
        datathon, where teams got a dataset and a few hours to find something interesting in it.
      </p>

      <h2>DataFest</h2>
      <p>
        My proudest moment was ASA DataFest at Loyola University Chicago in spring 2026. Teams from
        different colleges got the same large dataset and one weekend to find something worth
        telling. Our team won <strong>Best Insight</strong>. Standing up there with the award, after
        starting the club from nothing the year before, felt huge.
      </p>
      <figure>
        <img
          src={`${DIR}/datafest-award.jpg`}
          alt="Club members holding their DataFest award certificates with the judges."
          width="1400"
          height="653"
        />
        <figcaption>Best Insight at ASA DataFest, Loyola University Chicago.</figcaption>
      </figure>
      <figure>
        <img
          src={`${DIR}/datafest-team.jpg`}
          alt="The Augustana team in DataFest shirts in front of Loyola's seal."
          width="964"
          height="799"
        />
      </figure>

      <h2>Year two</h2>
      <p>
        This fall the club kept growing. We had a resume and LinkedIn roast at our first general
        meeting, a weekly &ldquo;Fresh Jobs Thursday&rdquo; email with new openings, a salary
        negotiation workshop with CORE, and guest speakers on using AI at work. We also took members
        to Chicago for a DataNight event to meet people working in data and tech.
      </p>
      <figure>
        <img
          src={`${DIR}/chicago-datanight.jpg`}
          alt="Club members with professionals at a DataNight event in Chicago."
          width="1179"
          height="867"
        />
        <figcaption>Chicago DataNight.</figcaption>
      </figure>

      <h2>Handing it off</h2>
      <p>
        The club now has about 140 members. In November we held our last exec meeting of my time
        leading it, and voted in the next board. It felt surreal. The club was kind of my baby, and
        letting go of it was strange. But the new board is really accomplished, and I&rsquo;m excited
        to see where they take it.
      </p>
      <p>
        If you&rsquo;re a student who wishes something existed at your school, my advice is to start
        it. You&rsquo;ll find more people who wanted the same thing than you&rsquo;d expect.
      </p>
    </>
  );
}
