import "../styles/pages/my-story.css";
import controlImg from "@/assets/story/control.jpg";
import distanceImg from "@/assets/story/distance.jpg";
import shiftImg from "@/assets/story/shift.jpg";
import connectionImg from "@/assets/story/connection.jpg";

export function MyStory() {
  return (
    <section className="nh-story" aria-labelledby="nh-story-title">
      <header className="nh-story__head">
        <p className="nh-story__eyebrow">From control to connection</p>
        <h2 id="nh-story-title" className="nh-story__title">My Story, My Why</h2>
      </header>

      <div className="nh-story__chapter">
        <img className="nh-story__img" src={controlImg} alt="A mother standing over her child at the table, arms folded" width={1200} height={900} loading="lazy" decoding="async" />
        <div className="nh-story__text">
          <span className="nh-story__step">Where I began</span>
          <p className="nh-story__lead">I wasn’t always the parent I am today.</p>
          <p>Like many parents, I believed that control meant safety and strictness meant love. I followed the patterns I had grown up with, trusting they were right.</p>
          <p className="nh-story__pause">But something felt off.</p>
        </div>
      </div>

      <div className="nh-story__chapter nh-story__chapter--flip">
        <img className="nh-story__img" src={distanceImg} alt="A mother sitting alone, quietly watching her child from a distance" width={1200} height={900} loading="lazy" decoding="async" />
        <div className="nh-story__text">
          <span className="nh-story__step">The distance</span>
          <p>Our connection was slowly fading. The more I tried to manage, the more distant we became.</p>
          <p className="nh-story__turn">That discomfort changed everything.</p>
        </div>
      </div>

      <div className="nh-story__chapter">
        <img className="nh-story__img" src={shiftImg} alt="A mother kneeling at eye level, listening gently to her child" width={1200} height={900} loading="lazy" decoding="async" />
        <div className="nh-story__text">
          <span className="nh-story__step">The shift</span>
          <p>I realized there was nothing wrong with me as a parent. I just needed more awareness and the right kind of support.</p>
          <p className="nh-story__turn">I stopped trying to control and started choosing connection.</p>
          <ul className="nh-story__swaps">
            <li><s>Fear</s> <span>Curiosity</span></li>
            <li><s>Judgement</s> <span>Understanding</span></li>
            <li><s>Reacting</s> <span>Responding</span></li>
          </ul>
        </div>
      </div>

      <div className="nh-story__chapter nh-story__chapter--flip">
        <img className="nh-story__img" src={connectionImg} alt="A mother and child hugging and laughing together at home" width={1200} height={900} loading="lazy" decoding="async" />
        <div className="nh-story__text">
          <span className="nh-story__step">Today</span>
          <p className="nh-story__lead">Today, I help parents make that same shift.</p>
          <p>Through the <strong>ABC Framework</strong> (<em>Awareness, Boundaries, Connection</em>), I support parents in building stronger, more peaceful relationships with their children.</p>
        </div>
      </div>

      <blockquote className="nh-story__close">
        <p><strong>When the Parent Changes</strong> The Home Changes.</p>
        <p>And every child deserves to feel <strong>SAFE. SEEN. DEEPLY CONNECTED.</strong></p>
      </blockquote>
    </section>
  );
}
