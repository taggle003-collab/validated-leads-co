import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const TEST_BASE_URL = "https://test.dodopayments.com";
const LIVE_BASE_URL = "https://live.dodopayments.com";
const WAITLIST_PRODUCT_PRICE = 100;
const WAITLIST_PAYMENT_METHODS = [
  "apple_pay",
  "google_pay",
  "upi_collect",
  "upi_intent",
  "credit",
  "debit",
];

const resolvePreferredBaseUrl = () => {
  const rawEnvironment = (
    Deno.env.get("DODO_PAYMENTS_ENVIRONMENT") ||
    Deno.env.get("DODO_PAYMENTS_MODE") ||
    "test_mode"
  ).toLowerCase();

  return rawEnvironment === "live" || rawEnvironment === "live_mode"
    ? LIVE_BASE_URL
    : TEST_BASE_URL;
};

const callDodoApi = async ({
  apiKey,
  method,
  path,
  body,
}: {
  apiKey: string;
  method: "GET" | "POST";
  path: string;
  body?: string;
}) => {
  const preferredBaseUrl = resolvePreferredBaseUrl();
  const fallbackBaseUrl = preferredBaseUrl === LIVE_BASE_URL ? TEST_BASE_URL : LIVE_BASE_URL;

  const send = async (baseUrl: string) => {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body,
    });

    const responseText = await response.text();

    return {
      baseUrl,
      response,
      responseText,
    };
  };

  let attempt = await send(preferredBaseUrl);

  if (attempt.response.status === 401) {
    console.warn(`Dodo returned 401 on ${preferredBaseUrl}; retrying ${fallbackBaseUrl}`);
    const retry = await send(fallbackBaseUrl);

    if (retry.response.ok) {
      attempt = retry;
    } else {
      console.error("Dodo API error:", retry.response.status, retry.responseText);
      throw new Error(`Dodo Payments API error [${retry.response.status}]: ${retry.responseText}`);
    }
  } else if (!attempt.response.ok) {
    console.error("Dodo API error:", attempt.response.status, attempt.responseText);
    throw new Error(`Dodo Payments API error [${attempt.response.status}]: ${attempt.responseText}`);
  }

  return attempt;
};

const resolveCheckoutProductId = async (
  apiKey: string,
  projectId: string,
  projectName: string,
  projectDescription: string,
) => {
  const configuredProductId = Deno.env.get("DODO_PAYMENTS_PRODUCT_ID")?.trim();
  if (configuredProductId) {
    return configuredProductId;
  }

  // Per-project product so each creator's checkout shows their own brand name
  // ("<Project> – Early Access") instead of a generic platform label.
  const existingProductsAttempt = await callDodoApi({
    apiKey,
    method: "GET",
    path: "/products?page_size=100&page_number=0&recurring=false",
  });

  const existingProducts = JSON.parse(existingProductsAttempt.responseText) as {
    items?: Array<{
      product_id?: string;
      name?: string;
      price?: number;
      price_detail?: { price?: number; type?: string | null };
      metadata?: Record<string, string>;
    }>;
  };

  const safeName = (projectName || "Early Access").trim().slice(0, 60);
  const productName = `${safeName} – Early Access`;
  const productDescription =
    (projectDescription || `Priority early access to ${safeName}.`).trim().slice(0, 240);

  const matchedProduct = existingProducts.items?.find((product) => {
    const productPrice = product.price_detail?.price ?? product.price;
    return Boolean(
      product.product_id &&
      productPrice === WAITLIST_PRODUCT_PRICE &&
      product.metadata?.project_id === projectId,
    );
  });

  if (matchedProduct?.product_id) {
    return matchedProduct.product_id;
  }

  const createProductPayload = JSON.stringify({
    name: productName,
    description: productDescription,
    tax_category: "digital_products",
    metadata: {
      project_id: projectId,
      project_name: safeName,
      payment_type: "early_access",
    },
    price: {
      currency: "USD",
      discount: 0,
      price: WAITLIST_PRODUCT_PRICE,
      purchasing_power_parity: false,
      type: "one_time_price",
    },
  });

  const createdProductAttempt = await callDodoApi({
    apiKey,
    method: "POST",
    path: "/products",
    body: createProductPayload,
  });

  const createdProduct = JSON.parse(createdProductAttempt.responseText) as { product_id?: string };

  if (!createdProduct.product_id) {
    throw new Error("Dodo product creation succeeded but no product_id was returned");
  }

  return createdProduct.product_id;
};

const createCheckoutSession = async ({
  apiKey,
  body,
}: {
  apiKey: string;
  body: string;
}) => {
  return callDodoApi({
    apiKey,
    method: "POST",
    path: "/checkouts",
    body,
  });
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const DODO_API_KEY = Deno.env.get("DODO_PAYMENTS_API_KEY");
    if (!DODO_API_KEY) {
      throw new Error("DODO_PAYMENTS_API_KEY is not configured");
    }

    const { projectId, email, projectName, projectPreview, projectDescription } = await req.json();
    if (!projectId || !email || !email.includes("@")) {
      return new Response(JSON.stringify({ error: "Invalid input" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const origin = req.headers.get("origin") || "https://id-preview--a963a71a-a54b-49d4-a8e0-6edc882f669f.lovable.app";
    const returnUrl = new URL(`/waitlist/${projectId}`, origin);
    returnUrl.searchParams.set("payment", "success");
    returnUrl.searchParams.set("email", email);

    if (projectPreview) {
      returnUrl.searchParams.set("preview", projectPreview);
    }

    const checkoutProductId = await resolveCheckoutProductId(
      DODO_API_KEY,
      projectId,
      projectName || "",
      projectDescription || "",
    );

    const checkoutPayload = JSON.stringify({
      customer: {
        email,
        name: email.split("@")[0],
      },
      product_cart: [
        {
          product_id: checkoutProductId,
          quantity: 1,
        },
      ],
      allowed_payment_method_types: WAITLIST_PAYMENT_METHODS,
      return_url: returnUrl.toString(),
      metadata: {
        project_id: projectId,
        project_name: projectName || "",
        email,
        type: "early_access",
      },
    });

    const attempt = await createCheckoutSession({
      apiKey: DODO_API_KEY,
      body: checkoutPayload,
    });

    const data = JSON.parse(attempt.responseText);

    return new Response(JSON.stringify({ payment_link: data.checkout_url, payment_id: data.checkout_id }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Checkout error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
