import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const BUCKET = "cimarro-media";
const ALLOWED_FOLDERS = new Set(["products", "categories", "reviews"]);

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const rawFolder = String(formData.get("folder") ?? "products");
    const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : "products";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Missing image file in form data." },
        { status: 400 }
      );
    }

    const supabase = createSupabaseAdminClient();

    // Ensure bucket exists if migration wasn't run yet
    await supabase.storage.createBucket(BUCKET, { public: true }).catch(() => {});

    const ext = file.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "jpg";
    const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(filePath, buffer, {
        contentType: file.type || "image/jpeg",
        upsert: false,
      });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(filePath);
    return NextResponse.json({ publicUrl: data.publicUrl, path: filePath });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    );
  }
}
