/**
 * لایهٔ صفحهٔ منو.
 * متادیتا و hreflang این صفحه در app/menu/page.tsx (سرور) تولید می‌شود
 * تا برای هر ?lang= محاسبه شود؛ این لایه فقط ساختار را نگه می‌دارد.
 */
export default function MenuLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
