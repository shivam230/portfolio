import BeamButton from "@/components/BeamButton";
import { EMAIL } from "@/lib/data";

/** Opens the visitor's mail app with the studio address filled in. */
export default function EmailButton() {
  return <BeamButton href={`mailto:${EMAIL}`}>Email</BeamButton>;
}
