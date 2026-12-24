import Scene from "./Scene.jsx";

/**
 * The Chat scene: a paper plane lifting out of an envelope. On wide screens the plane and its
 * ribbon (a cut-out layer over the sky drawn without them) glide up from the envelope as the page
 * opens, then stop; on phones and for reduced motion the still scene shows as it is.
 */
export default function PlaneScene() {
  return (
    <Scene scene="chatPlane" eager className="plane-scene" back="karm-chat-plane-sky" layers={[
      { file: "karm-chat-plane-flight", depth: 0.7, className: "plane-scene__flight" },
    ]} />
  );
}
