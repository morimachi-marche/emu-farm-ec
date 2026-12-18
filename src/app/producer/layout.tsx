import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

// 生産者の画面のレイアウト。ページの下の枠は、生産者の画面のリンクにする(SCR-059)。
export default function ProducerLayout({ children }: LayoutProps<"/producer">) {
  return (
    <>
      <SiteHeader />
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter audience="producer" />
    </>
  );
}
