import { SiteFooter } from "@/components/site-footer";

// 2段階認証の確認と手段の画面(SCR-025、SCR-028)のレイアウト。生産者と管理者が使うため、購入者のページの上の枠(「アカウント」)は置かず、ページの下の枠だけを置く(AUTH-008)。
export default function SecondFactorLayout({
  children,
}: LayoutProps<"/second-factor">) {
  return (
    <>
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter audience="shop" />
    </>
  );
}
