"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { productSchema } from "@/features/inventory/schemas/product.schema";
import { enforceProductLimit } from "@/services/subscription.service";
import { getActivityContext, logActivity } from "@/services/activity.service";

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
    const { supabase, businessId, userId, actorName } =
      await enforceProductLimit();

    const values = parsed.data;

    const productPayload = {
      business_id: businessId,
      name: values.name.trim(),
      sku: cleanText(values.sku)?.toUpperCase() ?? null,
      description: cleanText(values.description),
      quantity: values.quantity,
      cost_price: values.cost_price,
      selling_price: values.selling_price,
      low_stock_threshold: values.low_stock_threshold,
    };

    const { data: product, error } = await supabase
      .from("products")
      .insert(productPayload)
      .select("id, name, sku, quantity, cost_price, selling_price")
      .single();

    if (error) {
      const message = error.message.toLowerCase();

      if (message.includes("duplicate")) {
        return {
          error: "A product with this SKU already exists.",
        };
      }

      if (message.includes("product limit reached")) {
        return {
          error:
            "Product limit reached. Upgrade your plan to add more products.",
        };
      }

      if (message.includes("subscription is not active")) {
        return {
          error:
            "Your subscription is not active. Please renew or upgrade your plan.",
        };
      }

      return {
        error: error.message,
      };
    }

    if (product) {
      await logActivity({
        businessId,
        actorId: userId,
        actorName,
        action: "product.created",
        entityType: "product",
        entityId: product.id,
        entityLabel: product.name,
        summary: `Created product ${product.name}.`,
        metadata: {
          sku: product.sku,
          quantity: product.quantity,
          cost_price: product.cost_price,
          selling_price: product.selling_price,
        },
      });
    }

    revalidatePath("/dashboard/inventory");
    revalidatePath("/dashboard/activity");
    revalidatePath("/dashboard");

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
    const { supabase, businessId, userId, actorName } =
      await getActivityContext();

    const values = parsed.data;

    const { data: oldProduct, error: oldProductError } = await supabase
      .from("products")
      .select(
        "id, name, sku, description, quantity, cost_price, selling_price, low_stock_threshold",
      )
      .eq("id", productId)
      .eq("business_id", businessId)
      .eq("is_deleted", false)
      .maybeSingle();

    if (oldProductError || !oldProduct) {
      return {
        error: "Product not found.",
      };
    }

    const updatedPayload = {
      name: values.name.trim(),
      sku: cleanText(values.sku)?.toUpperCase() ?? null,
      description: cleanText(values.description),
      quantity: values.quantity,
      cost_price: values.cost_price,
      selling_price: values.selling_price,
      low_stock_threshold: values.low_stock_threshold,
    };

    const { data: updatedProduct, error } = await supabase
      .from("products")
      .update(updatedPayload)
      .eq("id", productId)
      .eq("business_id", businessId)
      .eq("is_deleted", false)
      .select(
        "id, name, sku, description, quantity, cost_price, selling_price, low_stock_threshold",
      )
      .single();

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

    await logActivity({
      businessId,
      actorId: userId,
      actorName,
      action: "product.updated",
      entityType: "product",
      entityId: productId,
      entityLabel: updatedProduct.name,
      summary: `Updated product ${updatedProduct.name}.`,
      metadata: {
        before: oldProduct,
        after: updatedProduct,
      },
    });

    revalidatePath("/dashboard/inventory");
    revalidatePath(`/dashboard/inventory/${productId}/edit`);
    revalidatePath("/dashboard/activity");
    revalidatePath("/dashboard");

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
  const { supabase, businessId, userId, actorName } =
    await getActivityContext();

  const { data: product } = await supabase
    .from("products")
    .select("id, name, sku, quantity")
    .eq("id", productId)
    .eq("business_id", businessId)
    .maybeSingle();

  await supabase
    .from("products")
    .update({
      is_deleted: true,
    })
    .eq("id", productId)
    .eq("business_id", businessId);

  if (product) {
    await logActivity({
      businessId,
      actorId: userId,
      actorName,
      action: "product.deleted",
      entityType: "product",
      entityId: product.id,
      entityLabel: product.name,
      summary: `Deleted product ${product.name} from active inventory.`,
      metadata: {
        sku: product.sku,
        quantity: product.quantity,
      },
    });
  }

  revalidatePath("/dashboard/inventory");
  revalidatePath("/dashboard/activity");
  revalidatePath("/dashboard");
}
