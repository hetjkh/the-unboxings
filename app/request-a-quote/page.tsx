import { permanentRedirect } from "next/navigation";

export default function RequestAQuotePage() {
  permanentRedirect("/contact-us");
}
