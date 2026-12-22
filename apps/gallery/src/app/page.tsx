import { HomePage } from "@/components/home-page";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/constants/site";
import { pageMeta } from "@/utils/seo";

export const metadata = pageMeta({
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  path: "/",
});

export default function Page() {
  return <HomePage />;
}
