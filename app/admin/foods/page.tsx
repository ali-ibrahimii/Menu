"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabaseClient";
import { isShopBranchSlug } from "@/lib/shopWeights";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  Utensils,
  Store,
  CheckCircle2,
  XCircle,
  ArrowUpDown,
  RefreshCw,
  ShoppingBag,
  Flame,
  Leaf,
  Clock,
  Users,
  X,
  LayoutGrid,
  List,
  Check,
  FilterX,
  Scale,
  ImageOff,
} from "lucide-react";
import { FullPageLoader } from "@/components/Loader";

interface Branch {
  id: string;
  name: string;
  slug?: string | null;
}

interface Category {
  id: string;
  name: string;
  name_en?: string | null;
  name_ar?: string | null;
  slug?: string | null;
  branch_id?: string | null;
}

interface FoodRecord {
  id: string;
  name_fa: string;
  name_ar?: string | null;
  name_en?: string | null;
  description_fa?: string | null;
  description_ar?: string | null;
  description_en?: string | null;
  ingredients_fa?: string | null;
  price: number;
  category?: string | null;
  category_id?: string | null;
  image_url?: string | null;
  images?: string[] | null;
  branch_id?: string | null;
  is_available: boolean;
  is_spicy?: boolean | null;
  is_vegetarian?: boolean | null;
  is_store_item?: boolean | null;
  cooking_time?: string | number | null;
  serves?: string | number | null;
  created_at?: string | null;
}

type SortKey =
  | "newest"
  | "name_asc"
  | "name_desc"
  | "price_asc"
  | "price_desc"
  | "status";

type ChannelFilter = "all" | "restaurant" | "shop";
type StatusFilter = "all" | "available" | "unavailable";
type ViewMode = "table" | "grid";

const theme = {
  page: "min-h-screen w-full bg-[#fff8ed] text-slate-900 dark:bg-slate-950 dark:text-white",
  card: "rounded-2xl sm:rounded-3xl border border-black/[0.06] bg-white/95 shadow-sm dark:border-white/10 dark:bg-slate-900/80 backdrop-blur",
  input:
    "rounded-xl bg-white dark:bg-slate-900 border-black/10 dark:border-white/10 focus-visible:ring-emerald-500/30",
};

function normalizeStr(val?: string | null): string {
  return (val || "").trim().toLowerCase();
}

export default function AdminFoodsPage() {
  const [foods, setFoods] = useState<FoodRecord[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filters & view controls
  const [search, setSearch] = useState("");
  const [selectedBranch, setSelectedBranch] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>("all");
  const [selectedChannel, setSelectedChannel] = useState<ChannelFilter>("all");
  const [sortBy, setSortBy] = useState<SortKey>("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("table");

  // Row-level interactive state
  const [busyToggleIds, setBusyToggleIds] = useState<Record<string, boolean>>(
    {},
  );
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState<string>("");
  const [savingPriceId, setSavingPriceId] = useState<string | null>(null);

  // Modals
  const [deleteTarget, setDeleteTarget] = useState<FoodRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [previewFood, setPreviewFood] = useState<FoodRecord | null>(null);

  const fetchData = useCallback(async (silent = false) => {
    if (silent) {
      setIsRefreshing(true);
    }
    try {
      const [foodsRes, branchesRes, categoriesRes] = await Promise.all([
        supabase
          .from("foods")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase.from("branches").select("id, name, slug").order("name"),
        supabase
          .from("categories")
          .select("id, name, name_en, name_ar, slug, branch_id")
          .order("order_index", { ascending: true }),
      ]);

      if (foodsRes.error) {
        toast.error("خطا در دریافت لیست محصولات");
      } else {
        setFoods((foodsRes.data as FoodRecord[]) || []);
      }

      setBranches((branchesRes.data as Branch[]) || []);
      setCategories((categoriesRes.data as Category[]) || []);
    } catch {
      toast.error("خطا در ارتباط با سرور");
    } finally {
      setIsInitialLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [foodsRes, branchesRes, categoriesRes] = await Promise.all([
          supabase
            .from("foods")
            .select("*")
            .order("created_at", { ascending: false }),
          supabase.from("branches").select("id, name, slug").order("name"),
          supabase
            .from("categories")
            .select("id, name, name_en, name_ar, slug, branch_id")
            .order("order_index", { ascending: true }),
        ]);

        if (!active) return;
        if (foodsRes.error) {
          toast.error("خطا در دریافت لیست محصولات");
        } else {
          setFoods((foodsRes.data as FoodRecord[]) || []);
        }
        setBranches((branchesRes.data as Branch[]) || []);
        setCategories((categoriesRes.data as Category[]) || []);
      } catch {
        if (active) toast.error("خطا در ارتباط با سرور");
      } finally {
        if (active) setIsInitialLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Quick lookup maps
  const branchMap = useMemo(() => {
    const map = new Map<string, Branch>();
    branches.forEach((b) => map.set(b.id, b));
    return map;
  }, [branches]);

  const isShopFood = useCallback(
    (food: FoodRecord): boolean => {
      if (food.is_store_item) return true;
      const branch = food.branch_id ? branchMap.get(food.branch_id) : undefined;
      return isShopBranchSlug(branch?.slug);
    },
    [branchMap],
  );

  // Resolve a food's Category record across category_id, slug, or name
  const resolveCategory = useCallback(
    (food: FoodRecord): Category | undefined => {
      if (food.category_id) {
        const byId = categories.find((c) => c.id === food.category_id);
        if (byId) return byId;
      }
      const key = normalizeStr(food.category);
      if (!key) return undefined;
      // Prefer same-branch match first
      const sameBranch = categories.find(
        (c) =>
          (!food.branch_id || !c.branch_id || c.branch_id === food.branch_id) &&
          (normalizeStr(c.slug) === key ||
            normalizeStr(c.name) === key ||
            c.id === food.category),
      );
      if (sameBranch) return sameBranch;
      return categories.find(
        (c) =>
          normalizeStr(c.slug) === key ||
          normalizeStr(c.name) === key ||
          c.id === food.category,
      );
    },
    [categories],
  );

  const getCategoryLabel = useCallback(
    (food: FoodRecord): string => {
      const cat = resolveCategory(food);
      if (cat?.name) return cat.name;
      return food.category || "بدون دسته‌بندی";
    },
    [resolveCategory],
  );

  const getBranchName = useCallback(
    (branchId?: string | null): string => {
      if (!branchId) return "بدون شعبه";
      return branchMap.get(branchId)?.name || "شعبه نامشخص";
    },
    [branchMap],
  );

  const getFoodThumbnail = (food: FoodRecord): string | null => {
    if (food.image_url) return food.image_url;
    if (Array.isArray(food.images) && food.images.length > 0 && food.images[0]) {
      return food.images[0];
    }
    return null;
  };

  // Categories available for the currently selected branch
  const availableCategories = useMemo(() => {
    if (selectedBranch === "all") return categories;
    const branchCats = categories.filter(
      (c) => !c.branch_id || c.branch_id === selectedBranch,
    );
    return branchCats.length > 0 ? branchCats : categories;
  }, [categories, selectedBranch]);

  // Reset category filter if branch switches and previous category is not in list
  const handleBranchChange = (nextBranch: string) => {
    setSelectedBranch(nextBranch);
    if (
      selectedCategory !== "all" &&
      nextBranch !== "all" &&
      !categories.some(
        (c) =>
          c.id === selectedCategory &&
          (!c.branch_id || c.branch_id === nextBranch),
      )
    ) {
      setSelectedCategory("all");
    }
  };

  // Base branch-scoped list (for KPI stats & channel tab counts)
  const branchScopedFoods = useMemo(() => {
    if (selectedBranch === "all") return foods;
    return foods.filter((f) => f.branch_id === selectedBranch);
  }, [foods, selectedBranch]);

  const stats = useMemo(() => {
    let available = 0;
    let unavailable = 0;
    let shop = 0;
    let restaurant = 0;
    for (const f of branchScopedFoods) {
      if (f.is_available) available++;
      else unavailable++;
      if (isShopFood(f)) shop++;
      else restaurant++;
    }
    return {
      total: branchScopedFoods.length,
      available,
      unavailable,
      shop,
      restaurant,
    };
  }, [branchScopedFoods, isShopFood]);

  const filteredFoods = useMemo(() => {
    const query = normalizeStr(search);
    const chosenCat =
      selectedCategory !== "all"
        ? categories.find((c) => c.id === selectedCategory)
        : undefined;

    const list = branchScopedFoods.filter((food) => {
      // Channel filter
      const shopFlag = isShopFood(food);
      if (selectedChannel === "shop" && !shopFlag) return false;
      if (selectedChannel === "restaurant" && shopFlag) return false;

      // Availability filter
      if (selectedStatus === "available" && !food.is_available) return false;
      if (selectedStatus === "unavailable" && food.is_available) return false;

      // Category filter (matches UUID id, slug, or Persian name robustly)
      if (chosenCat) {
        const foodCatKey = normalizeStr(food.category);
        const matchesId =
          food.category_id === chosenCat.id || food.category === chosenCat.id;
        const matchesSlug =
          Boolean(chosenCat.slug) &&
          foodCatKey === normalizeStr(chosenCat.slug);
        const matchesName =
          Boolean(chosenCat.name) &&
          foodCatKey === normalizeStr(chosenCat.name);
        if (!matchesId && !matchesSlug && !matchesName) return false;
      }

      // Search query across multilingual names, category, description, price
      if (query) {
        const catLabel = normalizeStr(getCategoryLabel(food));
        const haystack = [
          food.name_fa,
          food.name_en,
          food.name_ar,
          food.description_fa,
          food.category,
          catLabel,
          String(food.price ?? ""),
        ]
          .map(normalizeStr)
          .join(" ");
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case "name_asc":
          return (a.name_fa || "").localeCompare(b.name_fa || "", "fa");
        case "name_desc":
          return (b.name_fa || "").localeCompare(a.name_fa || "", "fa");
        case "price_asc":
          return Number(a.price || 0) - Number(b.price || 0);
        case "price_desc":
          return Number(b.price || 0) - Number(a.price || 0);
        case "status":
          return Number(b.is_available) - Number(a.is_available);
        case "newest":
        default: {
          const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
          const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
          return tb - ta;
        }
      }
    });

    return sorted;
  }, [
    branchScopedFoods,
    categories,
    getCategoryLabel,
    isShopFood,
    search,
    selectedCategory,
    selectedChannel,
    selectedStatus,
    sortBy,
  ]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (search.trim()) count++;
    if (selectedBranch !== "all") count++;
    if (selectedCategory !== "all") count++;
    if (selectedStatus !== "all") count++;
    if (selectedChannel !== "all") count++;
    return count;
  }, [
    search,
    selectedBranch,
    selectedCategory,
    selectedStatus,
    selectedChannel,
  ]);

  const resetFilters = () => {
    setSearch("");
    setSelectedBranch("all");
    setSelectedCategory("all");
    setSelectedStatus("all");
    setSelectedChannel("all");
    setSortBy("newest");
  };

  // Optimistic availability toggle
  const toggleAvailability = async (food: FoodRecord) => {
    const nextVal = !food.is_available;
    setBusyToggleIds((prev) => ({ ...prev, [food.id]: true }));
    setFoods((prev) =>
      prev.map((item) =>
        item.id === food.id ? { ...item, is_available: nextVal } : item,
      ),
    );
    if (previewFood?.id === food.id) {
      setPreviewFood({ ...previewFood, is_available: nextVal });
    }

    const { error } = await supabase
      .from("foods")
      .update({ is_available: nextVal })
      .eq("id", food.id);

    setBusyToggleIds((prev) => {
      const next = { ...prev };
      delete next[food.id];
      return next;
    });

    if (error) {
      // Revert optimistic update
      setFoods((prev) =>
        prev.map((item) =>
          item.id === food.id ? { ...item, is_available: !nextVal } : item,
        ),
      );
      toast.error("خطا در تغییر وضعیت موجودی");
    } else {
      toast.success(
        nextVal
          ? `«${food.name_fa}» فعال و موجود شد`
          : `«${food.name_fa}» ناموجود شد`,
      );
    }
  };

  // Quick inline price edit
  const startPriceEdit = (food: FoodRecord) => {
    setEditingPriceId(food.id);
    setPriceDraft(String(food.price ?? 0));
  };

  const cancelPriceEdit = () => {
    setEditingPriceId(null);
    setPriceDraft("");
  };

  const commitPriceEdit = async (food: FoodRecord) => {
    const cleaned = Number(priceDraft.replace(/[^\d.]/g, ""));
    if (!Number.isFinite(cleaned) || cleaned < 0) {
      toast.error("لطفاً مبلغ معتبری وارد کنید");
      return;
    }
    if (cleaned === Number(food.price)) {
      cancelPriceEdit();
      return;
    }

    setSavingPriceId(food.id);
    const { error } = await supabase
      .from("foods")
      .update({ price: cleaned })
      .eq("id", food.id);

    setSavingPriceId(null);

    if (error) {
      toast.error("خطا در بروزرسانی قیمت");
    } else {
      setFoods((prev) =>
        prev.map((item) =>
          item.id === food.id ? { ...item, price: cleaned } : item,
        ),
      );
      if (previewFood?.id === food.id) {
        setPreviewFood({ ...previewFood, price: cleaned });
      }
      toast.success(
        `قیمت «${food.name_fa}» به ${cleaned.toLocaleString("fa-IR")} تومان تغییر کرد`,
      );
      cancelPriceEdit();
    }
  };

  // Delete food
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    const target = deleteTarget;

    const { error } = await supabase
      .from("foods")
      .delete()
      .eq("id", target.id);

    setIsDeleting(false);

    if (error) {
      toast.error("خطا در حذف محصول");
    } else {
      setFoods((prev) => prev.filter((item) => item.id !== target.id));
      if (previewFood?.id === target.id) setPreviewFood(null);
      toast.success(`«${target.name_fa}» با موفقیت حذف شد`);
      setDeleteTarget(null);
    }
  };

  const cycleNameSort = () => {
    setSortBy((prev) => (prev === "name_asc" ? "name_desc" : "name_asc"));
  };

  const cyclePriceSort = () => {
    setSortBy((prev) => (prev === "price_desc" ? "price_asc" : "price_desc"));
  };

  if (isInitialLoading) {
    return <FullPageLoader />;
  }

  return (
    <div dir="rtl" className={theme.page}>
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5">
        {/* Hero Header */}
        <section className="relative overflow-hidden rounded-3xl border border-emerald-500/15 bg-gradient-to-l from-slate-900 via-emerald-950 to-slate-900 p-5 sm:p-7 text-white shadow-xl">
          <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-emerald-400/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-12 h-56 w-56 rounded-full bg-amber-400/15 blur-3xl" />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold text-emerald-200 backdrop-blur">
                <Utensils className="h-3.5 w-3.5" />
                مدیریت یکپارچه منوی رستوران و فروشگاه وطندار
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                مدیریت غذاها و محصولات
              </h1>
              <p className="text-xs sm:text-sm text-white/70 max-w-xl">
                جستجو، فیلتر شعب و دسته‌بندی، ویرایش سریع قیمت‌ها و کنترل لحظه‌ای
                موجودی اقلام رستوران و محصولات وزنی فروشگاه
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => fetchData(true)}
                disabled={isRefreshing}
                className="h-11 rounded-2xl border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white gap-2 px-4"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
                />
                <span className="text-xs sm:text-sm font-bold">بروزرسانی</span>
              </Button>

              <Link href="/admin/add-food">
                <Button className="h-11 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black gap-2 px-5 shadow-lg shadow-emerald-950/40">
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                  افزودن محصول جدید
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* KPI Stats Row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card className={`${theme.card} p-4`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  کل اقلام
                </p>
                <p className="mt-1 text-2xl sm:text-3xl font-black">
                  {stats.total.toLocaleString("fa-IR")}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200">
                <Utensils className="h-5 w-5" />
              </div>
            </div>
          </Card>

          <Card className={`${theme.card} p-4`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  موجود و فعال
                </p>
                <p className="mt-1 text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
                  {stats.available.toLocaleString("fa-IR")}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </div>
          </Card>

          <Card className={`${theme.card} p-4`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  ناموجود / غیرفعال
                </p>
                <p className="mt-1 text-2xl sm:text-3xl font-black text-rose-600 dark:text-rose-400">
                  {stats.unavailable.toLocaleString("fa-IR")}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
                <XCircle className="h-5 w-5" />
              </div>
            </div>
          </Card>

          <Card className={`${theme.card} p-4`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  اقلام فروشگاهی (وزنی)
                </p>
                <p className="mt-1 text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400">
                  {stats.shop.toLocaleString("fa-IR")}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-600 dark:text-blue-400">
                <ShoppingBag className="h-5 w-5" />
              </div>
            </div>
          </Card>
        </section>

        {/* Filter & Controls Toolbar */}
        <Card className={`${theme.card} p-4 sm:p-5 space-y-4`}>
          {/* Channel segmented tabs + view switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 p-1">
              {[
                { key: "all" as const, label: "همه اقلام", count: stats.total },
                {
                  key: "restaurant" as const,
                  label: "منوی رستوران",
                  count: stats.restaurant,
                },
                {
                  key: "shop" as const,
                  label: "محصولات فروشگاهی",
                  count: stats.shop,
                },
              ].map((tab) => {
                const active = selectedChannel === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setSelectedChannel(tab.key)}
                    className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold transition-all ${
                      active
                        ? "bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                        active
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-black/5 text-slate-500 dark:bg-white/10 dark:text-slate-400"
                      }`}
                    >
                      {tab.count.toLocaleString("fa-IR")}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              {activeFiltersCount > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={resetFilters}
                  className="h-9 rounded-xl text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 gap-1.5"
                >
                  <FilterX className="h-3.5 w-3.5" />
                  پاک‌سازی فیلترها ({activeFiltersCount})
                </Button>
              )}

              <div className="hidden md:inline-flex items-center rounded-xl border border-black/10 dark:border-white/10 bg-slate-50 dark:bg-slate-800/70 p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  title="نمای جدولی"
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                    viewMode === "table"
                      ? "bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white"
                      : "text-slate-500 hover:text-slate-900 dark:text-slate-400"
                  }`}
                >
                  <List className="h-4 w-4" />
                  جدول
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  title="نمای کارتی"
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                    viewMode === "grid"
                      ? "bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white"
                      : "text-slate-500 hover:text-slate-900 dark:text-slate-400"
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                  کارت
                </button>
              </div>
            </div>
          </div>

          {/* Search + Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
            <div className="relative lg:col-span-4">
              <Search className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جستجو نام فارسی/انگلیسی، دسته یا قیمت..."
                className={`${theme.input} h-11 pr-10 pl-9 text-sm`}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="پاک کردن جستجو"
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-black/5 hover:text-slate-700 dark:hover:bg-white/10"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="lg:col-span-2">
              <Select value={selectedBranch} onValueChange={handleBranchChange}>
                <SelectTrigger className={`${theme.input} h-11 text-sm`}>
                  <SelectValue placeholder="همه شعب" />
                </SelectTrigger>
                <SelectContent dir="rtl">
                  <SelectItem value="all">همه شعب</SelectItem>
                  {branches.map((branch) => (
                    <SelectItem key={branch.id} value={branch.id}>
                      {branch.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="lg:col-span-2">
              <Select
                value={selectedCategory}
                onValueChange={setSelectedCategory}
              >
                <SelectTrigger className={`${theme.input} h-11 text-sm`}>
                  <SelectValue placeholder="همه دسته‌ها" />
                </SelectTrigger>
                <SelectContent dir="rtl">
                  <SelectItem value="all">همه دسته‌ها</SelectItem>
                  {availableCategories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="lg:col-span-2">
              <Select
                value={selectedStatus}
                onValueChange={(v) => setSelectedStatus(v as StatusFilter)}
              >
                <SelectTrigger className={`${theme.input} h-11 text-sm`}>
                  <SelectValue placeholder="وضعیت" />
                </SelectTrigger>
                <SelectContent dir="rtl">
                  <SelectItem value="all">همه وضعیت‌ها</SelectItem>
                  <SelectItem value="available">موجود و فعال</SelectItem>
                  <SelectItem value="unavailable">ناموجود</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="lg:col-span-2">
              <Select
                value={sortBy}
                onValueChange={(v) => setSortBy(v as SortKey)}
              >
                <SelectTrigger className={`${theme.input} h-11 text-sm`}>
                  <SelectValue placeholder="مرتب‌سازی" />
                </SelectTrigger>
                <SelectContent dir="rtl">
                  <SelectItem value="newest">جدیدترین</SelectItem>
                  <SelectItem value="name_asc">نام (الف تا ی)</SelectItem>
                  <SelectItem value="name_desc">نام (ی تا الف)</SelectItem>
                  <SelectItem value="price_asc">ارزان‌ترین</SelectItem>
                  <SelectItem value="price_desc">گران‌ترین</SelectItem>
                  <SelectItem value="status">ابتدا موجودها</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Result count line */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/5 dark:border-white/10 pt-3 text-xs text-slate-500 dark:text-slate-400">
            <span>
              نمایش{" "}
              <b className="text-slate-900 dark:text-white">
                {filteredFoods.length.toLocaleString("fa-IR")}
              </b>{" "}
              محصول از{" "}
              <b className="text-slate-900 dark:text-white">
                {foods.length.toLocaleString("fa-IR")}
              </b>{" "}
              مورد ثبت‌شده
            </span>
            <span className="hidden sm:inline">
              نکته: با کلیک روی قیمت هر محصول می‌توانید آن را سریعاً در همین صفحه
              ویرایش کنید.
            </span>
          </div>
        </Card>

        {/* Empty State */}
        {filteredFoods.length === 0 ? (
          <Card className={`${theme.card} border-dashed py-16 px-4 text-center`}>
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-slate-100 dark:bg-white/10 text-slate-400">
              <Utensils className="h-8 w-8" />
            </div>
            <h2 className="text-lg font-black">محصولی با این فیلتر یافت نشد</h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              فیلترهای جستجو را تغییر دهید یا محصول جدیدی به منو و فروشگاه اضافه
              کنید.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              {activeFiltersCount > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetFilters}
                  className="rounded-xl font-bold"
                >
                  پاک‌سازی همه فیلترها
                </Button>
              )}
              <Link href="/admin/add-food">
                <Button className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold gap-2">
                  <Plus className="h-4 w-4" />
                  افزودن محصول جدید
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <>
            {/* Desktop Table View (proper RTL!) */}
            {viewMode === "table" && (
              <Card className={`hidden md:block ${theme.card} overflow-hidden`}>
                <div className="overflow-x-auto">
                  <Table dir="rtl" className="w-full">
                    <TableHeader>
                      <TableRow className="border-b border-black/5 dark:border-white/10 bg-slate-50/90 dark:bg-slate-800/60 hover:bg-slate-50/90 dark:hover:bg-slate-800/60">
                        <TableHead className="text-right font-extrabold text-xs text-slate-600 dark:text-slate-300 w-[300px]">
                          <button
                            type="button"
                            onClick={cycleNameSort}
                            className="inline-flex items-center gap-1.5 hover:text-emerald-600 transition"
                          >
                            محصول
                            <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                          </button>
                        </TableHead>
                        <TableHead className="text-right font-extrabold text-xs text-slate-600 dark:text-slate-300">
                          شعبه و کانال
                        </TableHead>
                        <TableHead className="text-right font-extrabold text-xs text-slate-600 dark:text-slate-300">
                          دسته‌بندی
                        </TableHead>
                        <TableHead className="text-right font-extrabold text-xs text-slate-600 dark:text-slate-300">
                          <button
                            type="button"
                            onClick={cyclePriceSort}
                            className="inline-flex items-center gap-1.5 hover:text-emerald-600 transition"
                          >
                            قیمت (تومان)
                            <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                          </button>
                        </TableHead>
                        <TableHead className="text-right font-extrabold text-xs text-slate-600 dark:text-slate-300">
                          موجودی
                        </TableHead>
                        <TableHead className="text-left font-extrabold text-xs text-slate-600 dark:text-slate-300 pl-5">
                          عملیات
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredFoods.map((food) => {
                        const thumb = getFoodThumbnail(food);
                        const shop = isShopFood(food);
                        const isEditingPrice = editingPriceId === food.id;
                        const isBusyToggle = Boolean(busyToggleIds[food.id]);

                        return (
                          <TableRow
                            key={food.id}
                            className={`border-b border-black/[0.04] dark:border-white/[0.06] transition-colors hover:bg-amber-50/40 dark:hover:bg-white/[0.03] ${
                              !food.is_available ? "opacity-75" : ""
                            }`}
                          >
                            {/* Product cell */}
                            <TableCell className="text-right py-3.5">
                              <div className="flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => setPreviewFood(food)}
                                  className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-black/10 dark:border-white/10 bg-slate-100 dark:bg-slate-800 group"
                                >
                                  {thumb ? (
                                    <Image
                                      src={thumb}
                                      alt={food.name_fa}
                                      fill
                                      unoptimized
                                      sizes="56px"
                                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center text-slate-400">
                                      <ImageOff className="h-5 w-5" />
                                    </div>
                                  )}
                                </button>
                                <div className="min-w-0 space-y-1">
                                  <button
                                    type="button"
                                    onClick={() => setPreviewFood(food)}
                                    className="block truncate text-sm font-black text-slate-900 hover:text-emerald-600 dark:text-white dark:hover:text-emerald-400 text-right max-w-[230px]"
                                  >
                                    {food.name_fa}
                                  </button>
                                  {food.name_en && (
                                    <p
                                      dir="ltr"
                                      className="truncate text-[11px] text-slate-500 dark:text-slate-400 max-w-[220px] text-right"
                                    >
                                      {food.name_en}
                                    </p>
                                  )}
                                  <div className="flex flex-wrap items-center gap-1">
                                    {food.is_spicy && (
                                      <span className="inline-flex items-center gap-0.5 rounded-full bg-orange-500/15 px-1.5 py-0.5 text-[10px] font-bold text-orange-700 dark:text-orange-300">
                                        <Flame className="h-2.5 w-2.5" />
                                        تند
                                      </span>
                                    )}
                                    {food.is_vegetarian && (
                                      <span className="inline-flex items-center gap-0.5 rounded-full bg-green-500/15 px-1.5 py-0.5 text-[10px] font-bold text-green-700 dark:text-green-300">
                                        <Leaf className="h-2.5 w-2.5" />
                                        گیاهی
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </TableCell>

                            {/* Branch & channel cell */}
                            <TableCell className="text-right py-3.5">
                              <div className="space-y-1.5">
                                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                                  <Store className="h-3.5 w-3.5 text-slate-400" />
                                  <span>{getBranchName(food.branch_id)}</span>
                                </div>
                                <div>
                                  {shop ? (
                                    <Badge className="rounded-full border-0 bg-blue-500/15 text-blue-700 dark:text-blue-300 text-[10px] font-bold gap-1">
                                      <Scale className="h-3 w-3" />
                                      فروشگاهی (وزنی)
                                    </Badge>
                                  ) : (
                                    <Badge className="rounded-full border-0 bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[10px] font-bold gap-1">
                                      <Utensils className="h-3 w-3" />
                                      رستوران
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </TableCell>

                            {/* Category cell */}
                            <TableCell className="text-right py-3.5">
                              <Badge
                                variant="secondary"
                                className="rounded-xl bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200 font-bold text-xs"
                              >
                                {getCategoryLabel(food)}
                              </Badge>
                            </TableCell>

                            {/* Price cell (inline editable) */}
                            <TableCell className="text-right py-3.5">
                              {isEditingPrice ? (
                                <div className="flex items-center gap-1.5 max-w-[190px]">
                                  <Input
                                    type="number"
                                    min={0}
                                    value={priceDraft}
                                    onChange={(e) =>
                                      setPriceDraft(e.target.value)
                                    }
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") {
                                        commitPriceEdit(food);
                                      } else if (e.key === "Escape") {
                                        cancelPriceEdit();
                                      }
                                    }}
                                    autoFocus
                                    className="h-8 w-28 rounded-lg text-xs font-bold"
                                  />
                                  <Button
                                    type="button"
                                    size="icon"
                                    disabled={savingPriceId === food.id}
                                    onClick={() => commitPriceEdit(food)}
                                    className="h-8 w-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                  </Button>
                                  <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    onClick={cancelPriceEdit}
                                    className="h-8 w-8 rounded-lg"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => startPriceEdit(food)}
                                  title="کلیک برای ویرایش سریع قیمت"
                                  className="group inline-flex items-center gap-1.5 rounded-xl px-2 py-1 -mr-2 hover:bg-emerald-500/10 transition text-right"
                                >
                                  <span className="font-black text-sm text-emerald-700 dark:text-emerald-400">
                                    {Number(food.price || 0).toLocaleString(
                                      "fa-IR",
                                    )}
                                  </span>
                                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                    تومان{shop ? " / کیلو" : ""}
                                  </span>
                                  <Pencil className="h-3 w-3 opacity-0 group-hover:opacity-70 text-emerald-600 transition" />
                                </button>
                              )}
                            </TableCell>

                            {/* Availability switch */}
                            <TableCell className="text-right py-3.5">
                              <div className="flex items-center gap-2.5">
                                <Switch
                                  checked={Boolean(food.is_available)}
                                  disabled={isBusyToggle}
                                  onCheckedChange={() =>
                                    toggleAvailability(food)
                                  }
                                />
                                <span
                                  className={`text-xs font-bold ${
                                    food.is_available
                                      ? "text-emerald-600 dark:text-emerald-400"
                                      : "text-rose-600 dark:text-rose-400"
                                  }`}
                                >
                                  {food.is_available ? "موجود" : "ناموجود"}
                                </span>
                              </div>
                            </TableCell>

                            {/* Actions */}
                            <TableCell className="text-left py-3.5 pl-4">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setPreviewFood(food)}
                                  title="پیش‌نمایش"
                                  className="h-9 w-9 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10"
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Link href={`/admin/edit/${food.id}`}>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    title="ویرایش کامل"
                                    className="h-9 w-9 rounded-xl text-blue-600 hover:bg-blue-50 hover:text-blue-700 dark:text-blue-400 dark:hover:bg-blue-950/40"
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                </Link>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setDeleteTarget(food)}
                                  title="حذف محصول"
                                  className="h-9 w-9 rounded-xl text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </Card>
            )}

            {/* Visual Grid View (always shown on mobile, or on desktop when viewMode === 'grid') */}
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 ${
                viewMode === "table" ? "md:hidden" : ""
              }`}
            >
              {filteredFoods.map((food) => {
                const thumb = getFoodThumbnail(food);
                const shop = isShopFood(food);
                const isEditingPrice = editingPriceId === food.id;
                const isBusyToggle = Boolean(busyToggleIds[food.id]);

                return (
                  <Card
                    key={food.id}
                    className={`${theme.card} overflow-hidden flex flex-col justify-between transition hover:shadow-md ${
                      !food.is_available ? "opacity-80" : ""
                    }`}
                  >
                    <div>
                      {/* Top visual banner */}
                      <div className="relative h-40 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        {thumb ? (
                          <Image
                            src={thumb}
                            alt={food.name_fa}
                            fill
                            unoptimized
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-slate-400">
                            <ImageOff className="h-8 w-8" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />

                        {/* Top badges */}
                        <div className="absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
                          {shop ? (
                            <Badge className="rounded-full border-0 bg-blue-600/90 text-white text-[10px] font-bold gap-1 backdrop-blur">
                              <Scale className="h-3 w-3" />
                              فروشگاهی (وزنی)
                            </Badge>
                          ) : (
                            <Badge className="rounded-full border-0 bg-slate-900/80 text-white text-[10px] font-bold gap-1 backdrop-blur">
                              <Utensils className="h-3 w-3" />
                              رستوران
                            </Badge>
                          )}

                          <Badge
                            className={`rounded-full border-0 text-[10px] font-bold backdrop-blur ${
                              food.is_available
                                ? "bg-emerald-500/90 text-white"
                                : "bg-rose-600/90 text-white"
                            }`}
                          >
                            {food.is_available ? "موجود" : "ناموجود"}
                          </Badge>
                        </div>

                        {/* Bottom overlay title */}
                        <div className="absolute bottom-3 right-3 left-3 text-white">
                          <h3 className="font-black text-base truncate drop-shadow">
                            {food.name_fa}
                          </h3>
                          <p className="text-[11px] text-white/80 truncate">
                            {getBranchName(food.branch_id)} •{" "}
                            {getCategoryLabel(food)}
                          </p>
                        </div>
                      </div>

                      {/* Card Body */}
                      <CardContent className="p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          {isEditingPrice ? (
                            <div className="flex items-center gap-1.5 flex-1">
                              <Input
                                type="number"
                                min={0}
                                value={priceDraft}
                                onChange={(e) => setPriceDraft(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") commitPriceEdit(food);
                                  if (e.key === "Escape") cancelPriceEdit();
                                }}
                                autoFocus
                                className="h-9 rounded-xl text-sm font-bold"
                              />
                              <Button
                                type="button"
                                size="icon"
                                disabled={savingPriceId === food.id}
                                onClick={() => commitPriceEdit(food)}
                                className="h-9 w-9 shrink-0 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white"
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                onClick={cancelPriceEdit}
                                className="h-9 w-9 shrink-0 rounded-xl"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startPriceEdit(food)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/10 px-3 py-1.5 text-emerald-700 dark:text-emerald-300"
                            >
                              <span className="font-black text-base">
                                {Number(food.price || 0).toLocaleString(
                                  "fa-IR",
                                )}
                              </span>
                              <span className="text-[11px] font-semibold">
                                تومان{shop ? " / کیلو" : ""}
                              </span>
                              <Pencil className="h-3 w-3 opacity-70" />
                            </button>
                          )}

                          {!isEditingPrice && (
                            <div className="flex items-center gap-2">
                              <Switch
                                checked={Boolean(food.is_available)}
                                disabled={isBusyToggle}
                                onCheckedChange={() => toggleAvailability(food)}
                              />
                            </div>
                          )}
                        </div>

                        {(food.is_spicy || food.is_vegetarian || food.name_en) && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {food.is_spicy && (
                              <Badge className="rounded-full border-0 bg-orange-500/15 text-orange-700 dark:text-orange-300 text-[10px] gap-1">
                                <Flame className="h-3 w-3" />
                                تند
                              </Badge>
                            )}
                            {food.is_vegetarian && (
                              <Badge className="rounded-full border-0 bg-green-500/15 text-green-700 dark:text-green-300 text-[10px] gap-1">
                                <Leaf className="h-3 w-3" />
                                گیاهی
                              </Badge>
                            )}
                            {food.name_en && (
                              <span
                                dir="ltr"
                                className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[180px]"
                              >
                                {food.name_en}
                              </span>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="grid grid-cols-3 gap-1.5 border-t border-black/5 dark:border-white/10 p-3 bg-slate-50/70 dark:bg-slate-800/40">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setPreviewFood(food)}
                        className="rounded-xl text-xs font-bold gap-1 h-9"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        مشاهده
                      </Button>
                      <Link href={`/admin/edit/${food.id}`} className="w-full">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="w-full rounded-xl text-xs font-bold gap-1 h-9 text-blue-600 dark:text-blue-400 border-blue-500/20 hover:bg-blue-50 dark:hover:bg-blue-950/30"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          ویرایش
                        </Button>
                      </Link>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteTarget(food)}
                        className="rounded-xl text-xs font-bold gap-1 h-9 text-rose-600 dark:text-rose-400 border-rose-500/20 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        حذف
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          </>
        )}

        {/* Delete Confirmation Dialog (Accessible Radix AlertDialog) */}
        <AlertDialog
          open={Boolean(deleteTarget)}
          onOpenChange={(open) => {
            if (!open && !isDeleting) setDeleteTarget(null);
          }}
        >
          <AlertDialogContent
            dir="rtl"
            className="rounded-3xl bg-white dark:bg-slate-900 border-black/10 dark:border-white/10"
          >
            <AlertDialogHeader className="text-right space-y-2">
              <AlertDialogTitle className="text-lg font-black text-rose-600 dark:text-rose-400">
                حذف محصول از منو
              </AlertDialogTitle>
              <AlertDialogDescription className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                آیا از حذف{" "}
                <b className="text-slate-900 dark:text-white">
                  «{deleteTarget?.name_fa}»
                </b>{" "}
                اطمینان دارید؟ این عملیات غیرقابل بازگشت است و محصول از منوی
                مشتریان نیز حذف می‌شود.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex-row-reverse sm:flex-row-reverse gap-2 pt-2">
              <AlertDialogAction
                onClick={(e) => {
                  e.preventDefault();
                  confirmDelete();
                }}
                disabled={isDeleting}
                className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold"
              >
                {isDeleting ? "در حال حذف..." : "بله، حذف شود"}
              </AlertDialogAction>
              <AlertDialogCancel
                disabled={isDeleting}
                className="rounded-xl font-bold mt-0"
              >
                انصراف
              </AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Rich Food Preview Dialog */}
        <Dialog
          open={Boolean(previewFood)}
          onOpenChange={(open) => {
            if (!open) setPreviewFood(null);
          }}
        >
          <DialogContent
            dir="rtl"
            className="max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-slate-900 border-black/10 dark:border-white/10 p-0"
          >
            {previewFood && (
              <div>
                <div className="relative h-56 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  {getFoodThumbnail(previewFood) ? (
                    <Image
                      src={getFoodThumbnail(previewFood)!}
                      alt={previewFood.name_fa}
                      fill
                      unoptimized
                      sizes="512px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400">
                      <ImageOff className="h-10 w-10" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <div className="absolute bottom-4 right-5 left-5 text-white">
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      <Badge
                        className={`rounded-full border-0 text-xs font-bold ${
                          previewFood.is_available
                            ? "bg-emerald-500 text-white"
                            : "bg-rose-600 text-white"
                        }`}
                      >
                        {previewFood.is_available ? "موجود" : "ناموجود"}
                      </Badge>
                      {isShopFood(previewFood) ? (
                        <Badge className="rounded-full border-0 bg-blue-600 text-white text-xs font-bold gap-1">
                          <Scale className="h-3 w-3" />
                          فروشگاهی (وزنی)
                        </Badge>
                      ) : (
                        <Badge className="rounded-full border-0 bg-amber-500 text-slate-950 text-xs font-bold">
                          منوی رستوران
                        </Badge>
                      )}
                    </div>
                    <DialogHeader className="text-right space-y-0.5">
                      <DialogTitle className="text-xl font-black text-white">
                        {previewFood.name_fa}
                      </DialogTitle>
                      <DialogDescription className="text-xs text-white/80">
                        {getBranchName(previewFood.branch_id)} •{" "}
                        {getCategoryLabel(previewFood)}
                      </DialogDescription>
                    </DialogHeader>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  {/* Multilingual names if present */}
                  {(previewFood.name_en || previewFood.name_ar) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {previewFood.name_en && (
                        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2.5">
                          <span className="text-slate-400 block mb-0.5">
                            نام انگلیسی
                          </span>
                          <span dir="ltr" className="font-bold block text-left">
                            {previewFood.name_en}
                          </span>
                        </div>
                      )}
                      {previewFood.name_ar && (
                        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2.5">
                          <span className="text-slate-400 block mb-0.5">
                            نام عربی
                          </span>
                          <span className="font-bold block">
                            {previewFood.name_ar}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Price & metadata */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-50/70 dark:bg-emerald-950/20 p-3.5">
                    <div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 block">
                        قیمت فروش
                      </span>
                      <span className="text-xl font-black text-emerald-700 dark:text-emerald-400">
                        {Number(previewFood.price || 0).toLocaleString("fa-IR")}{" "}
                        <span className="text-xs font-bold">
                          تومان{isShopFood(previewFood) ? " / کیلو" : ""}
                        </span>
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs font-bold text-slate-600 dark:text-slate-300">
                      {previewFood.cooking_time && (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-white dark:bg-slate-900 px-2.5 py-1.5 shadow-sm">
                          <Clock className="h-3.5 w-3.5 text-amber-500" />
                          {previewFood.cooking_time} دقیقه
                        </span>
                      )}
                      {previewFood.serves && (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-white dark:bg-slate-900 px-2.5 py-1.5 shadow-sm">
                          <Users className="h-3.5 w-3.5 text-blue-500" />
                          {previewFood.serves} نفر
                        </span>
                      )}
                    </div>
                  </div>

                  {previewFood.description_fa && (
                    <div className="space-y-1">
                      <h4 className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                        توضیحات
                      </h4>
                      <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                        {previewFood.description_fa}
                      </p>
                    </div>
                  )}

                  {previewFood.ingredients_fa && (
                    <div className="space-y-1">
                      <h4 className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                        مواد تشکیل‌دهنده
                      </h4>
                      <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                        {previewFood.ingredients_fa}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2.5 pt-2 border-t border-black/5 dark:border-white/10">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={Boolean(previewFood.is_available)}
                        disabled={Boolean(busyToggleIds[previewFood.id])}
                        onCheckedChange={() => toggleAvailability(previewFood)}
                      />
                      <span className="text-xs font-bold">
                        {previewFood.is_available
                          ? "در منو نمایش داده می‌شود"
                          : "موقتاً ناموجود است"}
                      </span>
                    </div>

                    <Link href={`/admin/edit/${previewFood.id}`}>
                      <Button className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold gap-1.5">
                        <Pencil className="h-4 w-4" />
                        ویرایش کامل
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
