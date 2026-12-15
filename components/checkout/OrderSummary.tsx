"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  MessageSquarePlus,
  Minus,
  Package,
  Plus,
  Scale,
  Store,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCartStore, cartKey, cartVariantLabel } from "@/stores/cartStore";
import type { CartItem } from "@/stores/cartStore";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslate } from "@/hooks/useTranslate";
import {
  formatNumber,
  formatPrice,
  formatVariantLabel,
  formatWeight,
} from "@/lib/shopWeights";
import { computeShopTotalWeightGrams, splitCartItems } from "@/lib/orders";
import type { OrderTotals } from "@/lib/orders";

type OrderSummaryProps = {
  items: CartItem[];
  totals: OrderTotals;
  branchName?: string | null;
};

/**
 * خلاصه‌ی سفارش در کنار فرم ثبت.
 * تفکیک «غذای رستوران» و «محصولات فروشگاهی (وزنی)» را به‌روشنی نشان می‌دهد
 * و امکان افزودن یادداشت اختصاصی برای هر ردیف و ویرایش تعداد را فراهم می‌کند.
 */
export default function OrderSummary({
  items,
  totals,
  branchName,
}: OrderSummaryProps) {
  const { language } = useLanguage();
  const t = useTranslate();
  const { restaurantItems, shopItems } = useMemo(
    () => splitCartItems(items),
    [items],
  );
  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );
  const shopTotalWeightGrams = useMemo(
    () => computeShopTotalWeightGrams(items),
    [items],
  );
  const currency = t("price");

  return (
    <aside className="lg:sticky lg:top-24 lg:self-start">
      <div className="rounded-3xl border border-black/5 bg-white/90 p-5 shadow-sm backdrop-blur dark:border-white/10 dark:bg-slate-900/70">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-black">{t("checkoutSummary")}</h2>
          <Badge variant="outline">
            {formatNumber(itemCount, language)} {t("items")}
          </Badge>
        </div>

        {branchName && (
          <p className="mt-2 rounded-xl bg-emerald-500/5 px-3 py-2 text-xs font-bold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
            {branchName}
          </p>
        )}

        <div className="mt-5 space-y-6">
          {restaurantItems.length > 0 && (
            <section aria-labelledby="checkout-restaurant-items">
              <h3
                id="checkout-restaurant-items"
                className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400"
              >
                <UtensilsCrossed size={14} />
                {t("checkoutRestaurantItems")}
              </h3>
              <div className="mt-2 space-y-3">
                {restaurantItems.map((item) => (
                  <OrderSummaryRow
                    key={cartKey(item)}
                    item={item}
                    showShopBadge={false}
                  />
                ))}
              </div>
            </section>
          )}

          {shopItems.length > 0 && (
            <section aria-labelledby="checkout-shop-items">
              <div className="flex items-center justify-between gap-2">
                <h3
                  id="checkout-shop-items"
                  className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-300"
                >
                  <Package size={14} />
                  {t("checkoutShopItems")}
                </h3>
                {shopTotalWeightGrams > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/10 dark:text-blue-300">
                    <Scale size={10} />
                    {formatWeight(shopTotalWeightGrams, language)}
                  </span>
                )}
              </div>
              <div className="mt-2 space-y-3">
                {shopItems.map((item) => (
                  <OrderSummaryRow
                    key={cartKey(item)}
                    item={item}
                    showShopBadge
                  />
                ))}
              </div>
            </section>
          )}

          {items.length === 0 && (
            <div className="rounded-2xl border border-dashed border-black/10 px-4 py-6 text-center dark:border-white/10">
              <Store size={22} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm font-bold">{t("checkoutEmpty")}</p>
              <p className="mt-1 text-xs opacity-60">
                {t("checkoutEmptyHint")}
              </p>
            </div>
          )}
        </div>

        <div className="mt-5 space-y-2 border-t border-black/5 pt-4 dark:border-white/10">
          {shopTotalWeightGrams > 0 && (
            <SummaryLine
              label={t("checkoutTotalWeight")}
              value={formatWeight(shopTotalWeightGrams, language)}
            />
          )}
          <SummaryLine
            label={t("checkoutSubtotal")}
            value={formatPrice(totals.subtotal, language, currency)}
          />
          {totals.deliveryFee > 0 && (
            <SummaryLine
              label={t("checkoutDeliveryFee")}
              value={formatPrice(totals.deliveryFee, language, currency)}
            />
          )}
          <SummaryLine
            label={t("checkoutTotal")}
            value={formatPrice(totals.finalPrice, language, currency)}
            strong
          />
        </div>
      </div>
    </aside>
  );
}

function OrderSummaryRow({
  item,
  showShopBadge,
}: {
  item: CartItem;
  showShopBadge: boolean;
}) {
  const { language } = useLanguage();
  const t = useTranslate();
  const { updateQuantity, removeFromCart, updateNotes } = useCartStore();
  const [editingNote, setEditingNote] = useState(Boolean(item.notes));
  const key = cartKey(item);
  const name =
    language === "fa"
      ? item.name_fa
      : language === "ar"
        ? item.name_ar || item.name_fa
        : item.name_en || item.name_fa;
  const variantLabel = cartVariantLabel(
    item,
    language === "fa" ? "fa" : language === "ar" ? "ar" : "en",
  );
  const formattedVariant = formatVariantLabel(
    variantLabel,
    item.weight_grams,
    language,
  );

  return (
    <div className="rounded-2xl border border-black/5 p-2.5 dark:border-white/10">
      <div className="flex items-start gap-3">
        <Image
          src={item.image_url || "/bg.jpg"}
          alt={name}
          width={56}
          height={56}
          className="h-14 w-14 shrink-0 rounded-xl object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <p className="min-w-0 flex-1 truncate text-sm font-bold">{name}</p>
            {showShopBadge && (
              <Badge className="shrink-0 bg-blue-500/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-300">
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

          <div className="mt-2 flex items-center justify-between gap-2">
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
              <span className="w-6 text-center text-sm font-black tabular-nums">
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
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7 opacity-60 hover:opacity-100"
                onClick={() => setEditingNote((prev) => !prev)}
                aria-label={t("checkoutAddItemNote")}
                title={t("checkoutAddItemNote")}
              >
                <MessageSquarePlus size={13} />
              </Button>
            </div>

            <p className="text-xs font-black text-emerald-600 dark:text-emerald-400">
              {formatPrice(item.price * item.quantity, language, t("price"))}
            </p>
          </div>
        </div>
      </div>

      {editingNote && (
        <div className="mt-2 border-t border-black/5 pt-2 dark:border-white/10">
          <Input
            value={item.notes ?? ""}
            onChange={(event) => updateNotes(key, event.target.value)}
            placeholder={t("checkoutItemNotePlaceholder")}
            className="h-8 text-xs"
            aria-label={t("checkoutItemNote")}
          />
        </div>
      )}
    </div>
  );
}

function SummaryLine({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-3 text-sm ${
        strong ? "pt-2 text-base font-black" : "font-medium"
      }`}
    >
      <span className="opacity-70">{label}</span>
      <span className={strong ? "text-emerald-600 dark:text-emerald-400" : ""}>
        {value}
      </span>
    </div>
  );
}
