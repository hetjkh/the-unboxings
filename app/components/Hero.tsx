import CampaignHero from "./CampaignHero";
import { HOME_HERO_DESKTOP_VIDEO, HOME_HERO_MOBILE_VIDEO, HOME_HERO_POSTER } from "../lib/home-videos";

export default function Hero() {
  return (
    <CampaignHero
      ariaLabel="Luxury Corporate Gifts & Branded Merchandise in Dubai & UAE"
      title={
        <>
          NOT JUST GIVEN.
          <br />
          REMEMBERED.
        </>
      }
      titleAlt="The Unboxing — Luxury corporate gifts and bespoke branded experiences in Dubai and the UAE"
      subline="Luxury corporate gifting in Dubai & the UAE, designed differently."
      heading
      image={HOME_HERO_POSTER}
      video={HOME_HERO_DESKTOP_VIDEO}
      mobileVideo={HOME_HERO_MOBILE_VIDEO}
      splitLayout
      priority
      bottomGradient
      fullViewport
    />
  );
}
