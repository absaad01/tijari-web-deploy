"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { productSchema } from "@/app/features/inventory/schemas/product.schema";

export type InventoryActionState = {
  error?: string;
  message?: string;
};

async function getUserBusinessId() {
  const supabase = await createClient();

  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  if (claimsError || !claimsData?.claims?.sub) {
    redirect("/login");
  }

  const userId = claimsData.claims.sub;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("business_id")
    .eq("id", userId)
    .single();

  if (profileError || !profile?.business_id) {
    throw new Error("Business workspace not found.");
  }

  return {
    supabase,
    businessId: profile.business_id as string,
  };
}

function cleanText(value: unknown) {
  const text = String(value ?? "").trim();
  return text.length > 0 ? text : null;
}

export async function createProductAction(
  _prevState: InventoryActionState,
  formData: FormData,
): Promise<InventoryActionState> {
  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    sku: formData.get("sku"),
    description: formData.get("description"),
    quantity: formData.get("quantity"),
    cost_price: formData.get("cost_price"),
    selling_price: formData.get("selling_price"),
    low_stock_threshold: formData.get("low_stock_threshold"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid product details.",
    };
  }

  try {
    const { supabase, businessId } = await getUserBusinessId();

    const { count, error: countError } = await supabase
      .from("products")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("business_id", businessId)
      .eq("is_deleted", false);

    if (countError) {
      return {
        error: countError.message,
      };
    }

    const { data: subscription, error: subscriptionError } = await supabase
      .from("subscriptions")
      .select("product_limit")
      .eq("business_id", businessId)
      .single();

    if (subscriptionError) {
      return {
        error: subscriptionError.message,
      };
    }

    const productLimit = subscription?.product_limit ?? 25;

    if ((count ?? 0) >= productLimit) {
      return {
        error: `You have reached your product limit of ${productLimit}. Upgrade your plan to add more products.`,
      };
    }

    const values = parsed.data;

    const { error } = await supabase.from("products").insert({
      business_id: businessId,
      name: values.name.trim(),
      sku: cleanText(values.sku)?.toUpperCase() ?? null,
      description: cleanText(values.description),
      quantity: values.quantity,
      cost_price: values.cost_price,
      selling_price: values.selling_price,
      low_stock_threshold: values.low_stock_threshold,
    });

    if (error) {
      if (error.message.toLowerCase().includes("duplicate")) {
        return {
          error: "A product with this SKU already exists.",
        };
      }

      return {
        error: error.message,
      };
    }

    revalidatePath("/dashboard/inventory");

    return {
      message: "Product added successfully.",
    };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Could not create product.",
    };
  }
}

export async function updateProductAction(
  productId: string,
  _prevState: InventoryActionState,
  formData: FormData,
): Promise<InventoryActionState> {
  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    sku: formData.get("sku"),
    description: formData.get("description"),
    quantity: formData.get("quantity"),
    cost_price: formData.get("cost_price"),
    selling_price: formData.get("selling_price"),
    low_stock_threshold: formData.get("low_stock_threshold"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid product details.",
    };
  }

  try {
    const { supabase, businessId } = await getUserBusinessId();
    const values = parsed.data;

    const { error } = await supabase
      .from("products")
      .update({
        name: values.name.trim(),
        sku: cleanText(values.sku)?.toUpperCase() ?? null,
        description: cleanText(values.description),
        quantity: values.quantity,
        cost_price: values.cost_price,
        selling_price: values.selling_price,
        low_stock_threshold: values.low_stock_threshold,
      })
      .eq("id", productId)
      .eq("business_id", businessId)
      .eq("is_deleted", false);

    if (error) {
      if (error.message.toLowerCase().includes("duplicate")) {
        return {
          error: "A product with this SKU already exists.",
        };
      }

      return {
        error: error.message,
      };
    }

    revalidatePath("/dashboard/inventory");
    revalidatePath(`/dashboard/inventory/${productId}/edit`);

    return {
      message: "Product updated successfully.",
    };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Could not update product.",
    };
  }
}

export async function softDeleteProductAction(
  productId: string,
): Promise<void> {
  const { supabase, businessId } = await getUserBusinessId();

  await supabase
    .from("products")
    .update({
      is_deleted: true,
    })
    .eq("id", productId)
    .eq("business_id", businessId);

  revalidatePath("/dashboard/inventory");
}
