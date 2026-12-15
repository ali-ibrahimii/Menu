"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Package,
  UtensilsCrossed,
  ReceiptText,
  CheckCircle2,
  Scale,
} from "lucide-react";
import {
  useCartStore,
  cartKey,
  cartVariantLabel,
  type CartItem,
} from "@/stores/cartStore";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  formatNumber,
  formatPrice,
  formatVariantLabel,
  formatWeight,
} from "@/lib/shopWeights";
import { computeShopTotalWeightGrams, splitCartItems } from "@/lib/orders";
import { translations } from "@/translations/translation";

// تم روشن / تاریک همسو با بقیه پروژه
const theme = {
  page: "bg-[#fff8ed] text-slate-900 dark:bg-slate-950 dark:text-white transition-colors duration-500",
  card: "rounded-2xl border border-black/5 bg-white/90 dark:border-white/10 dark:bg-slate-900/70 backdrop-blur shadow-sm",
  mutedText: "text-slate-600 dark:text-slate-400",
};

export default function CartDrawer() {
  const router = useRouter();
  const { language } = useLanguage();
  const {
    items,
    updateQuantity,
    removeFromCart,
    clearCart,
    getTotalPrice,
    getTotalItems,
  } = useCartStore();

  const t = useCallback(
    (key: string) => {
      const dict = translations[language] as Record<string, string>;
      return dict[key] ?? key;
    },
    [language],
  );

  const [open, setOpen] = useState(false);

  const subtotal = getTotalPrice();
  const totalItems = getTotalItems();

  const { restaurantItems, shopItems } = useMemo(
    () => splitCartItems(items),
    [items],
  );

  const shopTotalWeightGrams = useMemo(
    () => computeShopTotalWeightGrams(items),
    [items],
  );

  const handleCheckout = useCallback(() => {
    setOpen(false);
    router.push("/checkout");
  }, [router]);

  const renderCartRow = (item: CartItem, isShop: boolean) => {
    const key = cartKey(item);
    const variantLabel = cartVariantLabel(
      item,
      language === "en" || language === "ar" ? language : "fa",
    );
    const formattedVariant = formatVariantLabel(
      variantLabel,
      item.weight_grams,
      language,
    );
    const itemTitle =
      language === "fa"
        ? item.name_fa
        : language === "ar"
          ? item.name_ar || item.name_fa
          : item.name_en || item.name_fa;
    const lineTotal = formatPrice(
      item.price * item.quantity,
      language,
      t("price"),
    );

    return (
      <div key={key} className={`${theme.card} flex items-center gap-3 p-2.5`}>
        <Image
          src={item.image_url || "/bg.jpg"}
          alt={itemTitle}
          width={56}
          height={56}
          className="h-14 w-14 shrink-0 rounded-xl object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-sm font-bold">{itemTitle}</p>
            {isShop && (
              <Badge className="shrink-0 bg-blue-500/10 px-1.5 py-0 text-[9px] font-bold text-blue-600 dark:bg-blue-400/10 dark:text-blue-300">
                {t("checkoutStoreItemBadge")}
              </Badge>
            )}
          </div>

          {formattedVariant && (
            <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] font-bold text-amber-600 dark:text-amber-400">
              <Scale size={11} className="shrink-0" />
              <span className="truncate">{formattedVariant}</span>
            </p>
          )}

          {item.notes && (
            <p className="mt-0.5 truncate text-[10px] opacity-65">
              {item.notes}
            </p>
          )}

          <p className="mt-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
            {formatPrice(item.price, language, t("price"))}
            {item.quantity > 1 && (
              <span className="ms-1 text-[11px] font-medium opacity-80">
                = {lineTotal}
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7 rounded-full bg-black/5 dark:bg-white/10"
            onClick={() => updateQuantity(key, item.quantity - 1)}
            aria-label={t("checkoutRemove")}
          >
            <Minus size={12} />
          </Button>
          <span className="w-6 text-center text-sm font-bold tabular-nums">
            {formatNumber(item.quantity, language)}
          </span>
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7 rounded-full bg-black/5 dark:bg-white/10"
            onClick={() => updateQuantity(key, item.quantity + 1)}
            aria-label={t("checkoutQuantity")}
          >
            <Plus size={12} />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7 text-red-500"
            onClick={() => removeFromCart(key)}
            aria-label={t("checkoutRemove")}
          >
            <Trash2 size={14} />
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={t("cartTitle")}
        >
          <ShoppingCart size={20} />
          {totalItems > 0 && (
            <Badge className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 p-0 text-xs text-white">
              {formatNumber(totalItems, language)}
            </Badge>
          )}
        </Button>
      </DrawerTrigger>

      <DrawerContent
        className={`max-h-[92vh] ${theme.page} rounded-top`}
        dir={language === "en" ? "ltr" : "rtl"}
      >
        <div className="scrollbar-hide mx-auto flex max-h-[92vh] w-full max-w-lg flex-col overflow-y-auto">
          <DrawerHeader className="shrink-0">
            <div className="flex items-center justify-between gap-2">
              <DrawerTitle className="text-xl font-black">
                {t("cartTitle")}
              </DrawerTitle>
              <Link
                href="/my-orders"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/80 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/[0.12]"
              >
                <ReceiptText size={13} />
                {t("checkoutViewOrders")}
              </Link>
            </div>
            <p className={`${theme.mutedText} text-sm`}>{t("cartDes")}</p>
          </DrawerHeader>

          <div className="flex-1 space-y-4 overflow-y-auto px-4">
            {items.length === 0 ? (
              <div className="py-16 text-center">
                <ShoppingCart className="mx-auto mb-3 opacity-20" size={48} />
                <p className="font-medium">{t("emptyCart")}</p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    className="rounded-full border-black/10 dark:border-white/10"
                    onClick={() => setOpen(false)}
                  >
                    {t("goToMenu")}
                  </Button>
                  <Link href="/my-orders" onClick={() => setOpen(false)}>
                    <Button
                      variant="ghost"
                      className="gap-1.5 rounded-full text-emerald-600 dark:text-emerald-400"
                    >
                      <ReceiptText size={14} />
                      {t("checkoutViewOrders")}
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <>
                {/* بخش اول: اقلام رستوران (غذا و نوشیدنی) */}
                {restaurantItems.length > 0 && (
                  <section className="space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <h3 className="flex items-center gap-1.5 text-xs font-black text-slate-600 dark:text-slate-300">
                        <UtensilsCrossed size={13} className="text-emerald-600 dark:text-emerald-400" />
                        {t("checkoutRestaurantItems")}
                      </h3>
                      <span className="text-[11px] font-bold opacity-60">
                        {formatNumber(
                          restaurantItems.reduce((s, i) => s + i.quantity, 0),
                          language,
                        )}{" "}
                        {t("items")}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {restaurantItems.map((item) => renderCartRow(item, false))}
                    </div>
                  </section>
                )}

                {/* بخش دوم: محصولات فروشگاهی (سوغات و خشکبار وزنی) */}
                {shopItems.length > 0 && (
                  <section className="space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <h3 className="flex items-center gap-1.5 text-xs font-black text-blue-600 dark:text-blue-300">
                        <Package size={13} />
                        {t("checkoutShopItems")}
                      </h3>
                      {shopTotalWeightGrams > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/10 dark:text-blue-300">
                          <Scale size={10} />
                          {formatWeight(shopTotalWeightGrams, language)}
                        </span>
                      )}
                    </div>
                    <div className="space-y-2">
                      {shopItems.map((item) => renderCartRow(item, true))}
                    </div>
                  </section>
                )}

                {/* جمع کل */}
                <div className={`${theme.card} space-y-2 p-4 text-sm`}>
                  {shopTotalWeightGrams > 0 && (
                    <div className="flex items-center justify-between text-xs text-blue-700 dark:text-blue-300">
                      <span className="font-bold">{t("checkoutTotalWeight")}</span>
                      <span className="font-black">
                        {formatWeight(shopTotalWeightGrams, language)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-black">
                    <span>{t("subtotal")}</span>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      {formatPrice(subtotal, language, t("price"))}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>

          <DrawerFooter className="flex-col gap-2 px-4 pb-6">
            {items.length > 0 && (
              <Button
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-sm font-black text-white shadow-xl shadow-emerald-500/20 transition hover:from-emerald-600 hover:to-teal-600"
                onClick={handleCheckout}
              >
                <CheckCircle2 size={18} />
                {t("checkout")}
              </Button>
            )}
            <div className="flex gap-2">
              {items.length > 0 && (
                <Button
                  variant="outline"
                  className="h-11 flex-1 rounded-xl border-red-500 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                  onClick={clearCart}
                >
                  {t("clearCart")}
                </Button>
              )}
              <Button
                variant="outline"
                className="h-11 flex-1 rounded-xl border-black/10 bg-white dark:border-white/10 dark:bg-slate-900"
                onClick={() => setOpen(false)}
              >
                {t("continueShopping")}
              </Button>
            </div>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
