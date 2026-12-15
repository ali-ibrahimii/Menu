import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * سوپابیس بدون متغیرهای محیطی کار نمی‌کند، اما سایت باید بدون پایگاه داده
 * هم بیلد و هم پیش‌نمایش محلی سالم بماند. این کلاینت جایگزین فقط زنجیره‌های
 * پرس‌وجو را برمی‌گرداند و در هر فراخوانی یک خطای خوانا می‌دهد؛ در محیط واقعی
 * هیچ‌کدام از این مسیرها اجرا نمی‌شوند.
 */
function createUnconfiguredClient(): SupabaseClient {
  const result = {
    data: null,
    error: new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    ),
  };

  const chain: Record<string, unknown> = {
    then: (
      resolve: (value: unknown) => unknown,
      reject?: (reason: unknown) => unknown,
    ) => Promise.resolve(result).then(resolve, reject),
  };

  const handler: ProxyHandler<Record<string, unknown>> = {
    get(target, prop) {
      if (prop in target) return target[prop as string];
      if (prop === "catch") {
        return (onRejected: (reason: unknown) => unknown) =>
          Promise.resolve(result).catch(onRejected);
      }
      // هر متد راه‌انداز (select/eq/order/insert/... ) همان زنجیره را برمی‌گرداند
      return () => chain;
    },
  };

  const query = new Proxy(chain, handler);
  return new Proxy({ from: () => query }, handler) as unknown as SupabaseClient;
}

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : createUnconfiguredClient();
