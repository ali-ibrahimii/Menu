"use client";

import {
  AlertTriangle,
  Banknote,
  Bike,
  Check,
  CreditCard,
  Package,
  Scale,
  Store,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatWeight } from "@/lib/shopWeights";
import type { CheckoutForm } from "@/lib/orders";

type CheckoutStepsProps = {
  step: number;
  form: CheckoutForm;
  setForm: React.Dispatch<React.SetStateAction<CheckoutForm>>;
  errors: string[];
  t: (key: string) => string;
  hasRestaurantItems: boolean;
  hasShopItems: boolean;
  totalShopWeightGrams: number;
};

const hasError = (errors: string[], ...keys: string[]) =>
  keys.some((key) => errors.includes(key));

/**
 * محتوای گام‌های ۱ تا ۴. صفحهٔ اصلی state را نگه می‌دارد تا بین
 * گام‌ها جابه‌جا شدن و مرور نهایی ساده بماند.
 */
export default function CheckoutSteps({
  step,
  form,
  setForm,
  errors,
  t,
  hasRestaurantItems,
  hasShopItems,
  totalShopWeightGrams,
}: CheckoutStepsProps) {
  const { language } = useLanguage();
  const isMixedOrder = hasRestaurantItems && hasShopItems;

  if (step === 1) {
    return (
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-black sm:text-2xl">
            {t("checkoutStepCustomer")}
          </h2>
          <p className="mt-1 text-sm opacity-70">{t("checkoutSubtitle")}</p>
        </div>

        {isMixedOrder && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-3.5 text-xs leading-6 text-blue-800 dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-blue-200">
            <Package size={16} className="mt-0.5 shrink-0" />
            <p className="font-bold">{t("checkoutMixedOrderNotice")}</p>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <Label htmlFor="checkout-name">{t("checkoutCustomerName")}</Label>
            <Input
              id="checkout-name"
              value={form.customerName}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  customerName: event.target.value,
                }))
              }
              placeholder={t("customerNamePlaceholder")}
              autoComplete="name"
              aria-invalid={hasError(errors, "checkoutCustomerName")}
              className="mt-1.5"
            />
            {hasError(errors, "checkoutCustomerName") && (
              <p className="mt-1 text-xs font-bold text-red-500">
                {t("customerNameRequired")}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="checkout-phone">{t("checkoutPhone")}</Label>
            <Input
              id="checkout-phone"
              type="tel"
              value={form.phone}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  phone: event.target.value,
                }))
              }
              placeholder="0912 000 0000"
              autoComplete="tel"
              dir="ltr"
              aria-invalid={hasError(errors, "checkoutPhone")}
              className="mt-1.5"
            />
            <p className="mt-1 text-xs opacity-60">{t("checkoutPhoneHint")}</p>
            {hasError(errors, "checkoutPhone") && (
              <p className="mt-1 text-xs font-bold text-red-500">
                {t("checkoutPhoneRequired")}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-black sm:text-2xl">
            {t("checkoutStepShipping")}
          </h2>
          <p className="mt-1 text-sm opacity-70">{t("checkoutOrderType")}</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3" role="radiogroup">
          <OrderTypeCard
            active={form.orderType === "dine_in"}
            onClick={() =>
              setForm((previous) => ({ ...previous, orderType: "dine_in" }))
            }
            icon={Store}
            title={t("checkoutDineIn")}
            description={t("checkoutDineInDesc")}
          />
          <OrderTypeCard
            active={form.orderType === "delivery"}
            onClick={() =>
              setForm((previous) => ({ ...previous, orderType: "delivery" }))
            }
            icon={Bike}
            title={t("checkoutDelivery")}
            description={t("checkoutDeliveryDesc")}
          />
          <OrderTypeCard
            active={form.orderType === "inter_city"}
            onClick={() =>
              setForm((previous) => ({ ...previous, orderType: "inter_city" }))
            }
            icon={Package}
            title={t("checkoutInterCity")}
            description={t("checkoutInterCityDesc")}
          />
        </div>

        {form.orderType === "dine_in" && (
          <div className="rounded-2xl border border-black/5 p-4 dark:border-white/10">
            <Label htmlFor="checkout-table">{t("checkoutTableNumber")}</Label>
            <Input
              id="checkout-table"
              value={form.tableNumber}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  tableNumber: event.target.value,
                }))
              }
              placeholder={t("checkoutTableNumberHint")}
              className="mt-1.5"
            />
          </div>
        )}

        {form.orderType === "delivery" && (
          <div className="space-y-4 rounded-2xl border border-black/5 p-4 dark:border-white/10">
            <div>
              <Label htmlFor="checkout-delivery-phone">
                {t("checkoutPhone")}
              </Label>
              <Input
                id="checkout-delivery-phone"
                type="tel"
                value={form.phone}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    phone: event.target.value,
                  }))
                }
                placeholder="0912 000 0000"
                autoComplete="tel"
                dir="ltr"
                aria-invalid={hasError(errors, "checkoutPhone")}
                className="mt-1.5"
              />
              {hasError(errors, "checkoutPhone") && (
                <p className="mt-1 text-xs font-bold text-red-500">
                  {t("checkoutPhoneRequired")}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="checkout-address">
                {t("checkoutDeliveryAddress")}
              </Label>
              <Textarea
                id="checkout-address"
                rows={3}
                value={form.deliveryAddress}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    deliveryAddress: event.target.value,
                  }))
                }
                placeholder={t("checkoutDeliveryAddressPlaceholder")}
                aria-invalid={hasError(errors, "checkoutDeliveryAddress")}
                className="mt-1.5"
              />
              {hasError(errors, "checkoutDeliveryAddress") && (
                <p className="mt-1 text-xs font-bold text-red-500">
                  {t("checkoutDeliveryAddressRequired")}
                </p>
              )}
            </div>
          </div>
        )}

        {form.orderType === "inter_city" && (
          <div className="space-y-4 rounded-2xl border border-black/5 p-4 dark:border-white/10">
            {hasRestaurantItems && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs font-bold text-amber-800 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
                <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                <span>{t("checkoutInterCityFoodWarning")}</span>
              </div>
            )}

            {totalShopWeightGrams > 0 && (
              <div className="flex items-center justify-between rounded-xl bg-blue-500/5 px-3 py-2 text-xs text-blue-700 dark:bg-blue-400/10 dark:text-blue-200">
                <span className="flex items-center gap-1.5 font-bold">
                  <Scale size={14} />
                  {t("checkoutTotalWeight")}
                </span>
                <span className="font-black">
                  {formatWeight(totalShopWeightGrams, language)}
                </span>
              </div>
            )}

            <div>
              <Label htmlFor="checkout-inter-phone">{t("checkoutPhone")}</Label>
              <Input
                id="checkout-inter-phone"
                type="tel"
                value={form.phone}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    phone: event.target.value,
                  }))
                }
                placeholder="0912 000 0000"
                autoComplete="tel"
                dir="ltr"
                aria-invalid={hasError(errors, "checkoutPhone")}
                className="mt-1.5"
              />
              {hasError(errors, "checkoutPhone") && (
                <p className="mt-1 text-xs font-bold text-red-500">
                  {t("checkoutPhoneRequired")}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="checkout-city">
                {t("checkoutInterCityCity")}
              </Label>
              <Input
                id="checkout-city"
                value={form.interCityCity}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    interCityCity: event.target.value,
                  }))
                }
                placeholder={t("checkoutInterCityCityPlaceholder")}
                aria-invalid={hasError(errors, "checkoutInterCityCity")}
                className="mt-1.5"
              />
              {hasError(errors, "checkoutInterCityCity") && (
                <p className="mt-1 text-xs font-bold text-red-500">
                  {t("checkoutInterCityCityRequired")}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="checkout-inter-address">
                {t("checkoutDeliveryAddress")} ({t("optional")})
              </Label>
              <Textarea
                id="checkout-inter-address"
                rows={2}
                value={form.deliveryAddress}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    deliveryAddress: event.target.value,
                  }))
                }
                placeholder={t("checkoutDeliveryAddressPlaceholder")}
                className="mt-1.5"
              />
            </div>
            <p className="text-xs opacity-60">{t("checkoutInterCityHint")}</p>
          </div>
        )}
      </div>
    );
  }

  if (step === 3) {
    return (
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-black sm:text-2xl">
            {t("checkoutStepPayment")}
          </h2>
          <p className="mt-1 text-sm opacity-70">{t("checkoutPayment")}</p>
        </div>

        {hasShopItems && (
          <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 text-sm dark:border-blue-400/20 dark:bg-blue-400/10">
            <p className="font-bold">{t("checkoutShopNotice")}</p>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2" role="radiogroup">
          <PaymentCard
            active={form.paymentMethod === "cash"}
            onClick={() =>
              setForm((previous) => ({ ...previous, paymentMethod: "cash" }))
            }
            icon={Banknote}
            title={t("checkoutCash")}
            description={t("checkoutCashDesc")}
          />
          <PaymentCard
            active={form.paymentMethod === "online"}
            onClick={() =>
              setForm((previous) => ({
                ...previous,
                paymentMethod: "online",
              }))
            }
            icon={CreditCard}
            title={t("checkoutOnline")}
            description={t("checkoutOnlineDesc")}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="checkout-notes">{t("checkoutNotes")}</Label>
          <Textarea
            id="checkout-notes"
            rows={4}
            value={form.notes}
            onChange={(event) =>
              setForm((previous) => ({ ...previous, notes: event.target.value }))
            }
            placeholder={t("checkoutNotesPlaceholder")}
          />
          <p className="text-xs opacity-60">{t("checkoutNotesHint")}</p>
        </div>

        <div className="rounded-2xl border border-black/5 p-4 text-sm dark:border-white/10">
          <div className="flex items-center justify-between gap-3">
            <span className="opacity-70">{t("checkoutOrderType")}</span>
            <span className="font-bold">
              {form.orderType === "dine_in"
                ? t("checkoutDineIn")
                : form.orderType === "delivery"
                  ? t("checkoutDelivery")
                  : t("checkoutInterCity")}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-black sm:text-2xl">
          {t("checkoutStepReview")}
        </h2>
        <p className="mt-1 text-sm opacity-70">{t("checkoutReviewHint")}</p>
      </div>

      <div className="space-y-3 rounded-3xl border border-black/5 p-4 dark:border-white/10">
        <ReviewRow label={t("checkoutCustomerName")} value={form.customerName} />
        {form.phone.trim() && (
          <ReviewRow label={t("checkoutPhone")} value={form.phone} dir="ltr" />
        )}
        <ReviewRow
          label={t("checkoutOrderType")}
          value={
            form.orderType === "dine_in"
              ? t("checkoutDineIn")
              : form.orderType === "delivery"
                ? t("checkoutDelivery")
                : t("checkoutInterCity")
          }
        />
        {form.orderType === "dine_in" && form.tableNumber.trim() && (
          <ReviewRow label={t("checkoutTableNumber")} value={form.tableNumber} />
        )}
        {form.orderType === "delivery" && (
          <ReviewRow
            label={t("checkoutDeliveryAddress")}
            value={form.deliveryAddress}
          />
        )}
        {form.orderType === "inter_city" && (
          <>
            <ReviewRow
              label={t("checkoutInterCityCity")}
              value={form.interCityCity}
            />
            {form.deliveryAddress.trim() && (
              <ReviewRow
                label={`${t("checkoutDeliveryAddress")} (${t("optional")})`}
                value={form.deliveryAddress}
              />
            )}
          </>
        )}
        <ReviewRow
          label={t("checkoutPayment")}
          value={
            form.paymentMethod === "cash"
              ? t("checkoutCash")
              : t("checkoutOnline")
          }
        />
        {totalShopWeightGrams > 0 && (
          <ReviewRow
            label={t("checkoutTotalWeight")}
            value={formatWeight(totalShopWeightGrams, language)}
          />
        )}
        {form.notes.trim() && (
          <ReviewRow label={t("checkoutNotes")} value={form.notes} />
        )}
      </div>

      {hasShopItems && (
        <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 text-sm dark:border-blue-400/20 dark:bg-blue-400/10">
          <p className="font-bold">
            {isMixedOrder
              ? t("checkoutMixedOrderNotice")
              : t("checkoutShopNotice")}
          </p>
        </div>
      )}

      <div className="flex items-start gap-2 rounded-2xl bg-emerald-500/5 p-4 text-xs leading-6 dark:bg-emerald-400/10">
        <Check
          size={16}
          className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-300"
        />
        <p>{t("checkoutReviewConsent")}</p>
      </div>
    </div>
  );
}

function OrderTypeCard({
  active,
  onClick,
  icon: Icon,
  title,
  description,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Store;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`flex flex-col items-start gap-2 rounded-2xl border p-4 text-start transition-all ${
        active
          ? "border-emerald-500 bg-emerald-500/5 shadow-lg shadow-emerald-500/10 dark:border-emerald-400 dark:bg-emerald-400/10"
          : "border-black/10 bg-white hover:border-emerald-500/40 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-emerald-400/40"
      }`}
    >
      <Icon
        size={20}
        className={
          active
            ? "text-emerald-600 dark:text-emerald-300"
            : "text-slate-500 dark:text-slate-400"
        }
      />
      <span className="mt-1 text-sm font-black">{title}</span>
      <span className="text-[11px] leading-5 opacity-70">{description}</span>
    </button>
  );
}

function PaymentCard({
  active,
  onClick,
  icon: Icon,
  title,
  description,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Banknote;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`flex items-start gap-3 rounded-2xl border p-4 text-start transition-all ${
        active
          ? "border-emerald-500 bg-emerald-500/5 shadow-lg shadow-emerald-500/10 dark:border-emerald-400 dark:bg-emerald-400/10"
          : "border-black/10 bg-white hover:border-emerald-500/40 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-emerald-400/40"
      }`}
    >
      <Icon
        size={20}
        className={
          active
            ? "mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-300"
            : "mt-0.5 shrink-0 text-slate-500 dark:text-slate-400"
        }
      />
      <span className="min-w-0">
        <span className="block text-sm font-black">{title}</span>
        <span className="mt-1 block text-[11px] leading-5 opacity-70">
          {description}
        </span>
      </span>
    </button>
  );
}

function ReviewRow({
  label,
  value,
  dir,
}: {
  label: string;
  value: string;
  dir?: "ltr" | "rtl";
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-dashed border-black/10 pb-2 last:border-0 dark:border-white/10">
      <span className="shrink-0 text-xs font-bold opacity-60">{label}</span>
      <span className="max-w-[65%] text-end text-sm font-bold" dir={dir}>
        {value}
      </span>
    </div>
  );
}
