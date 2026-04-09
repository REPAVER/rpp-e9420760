import { MockSiteRenderer } from "@/components/mock-site-renderer";
import config from "@/data/config.json";

export default function Page() {
  return <MockSiteRenderer config={config as any} />;
}
