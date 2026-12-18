import { SiteFooter } from "@/components/site-footer";

// パスワードの再設定(SCR-026、SCR-027)のレイアウト。会員と管理者が使うため、購入者のページの上の枠(「アカウント」)は置かず、ページの下の枠だけを置く(AUTH-008)。
export default function PasswordResetLayout({
  children,
}: LayoutProps<"/password-reset">) {
  return (
    <>
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter audience="shop" />
    </>
  );
}
