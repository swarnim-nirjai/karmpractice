import Scene from "../components/Scene.jsx";
import { PAGES } from "../router.js";
import { Hero, StaticPage } from "./parts.jsx";

/** An address the site doesn't have: a signpost, and the way back to every page. */
export default function NotFound() {
  return (
    <StaticPage>
      <Hero title="Lost? Let’s find the path." art={<Scene scene="notFound" eager />}>
        <nav aria-label="Pages">
          <ul className="lost">
            {PAGES.map(({ path, label }) => <li key={path}><a className="btn btn--line" href={path}>{label}</a></li>)}
          </ul>
        </nav>
      </Hero>
    </StaticPage>
  );
}
