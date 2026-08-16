import { supabase } from "@/lib/supabase";

type Bucket = "avatars" | "photos" | "documents";

interface UploadResult {
  publicUrl: string;
  path: string;
}

export const storageService = {
  /**
   * Upload a file from a local URI to Supabase Storage.
   * Returns the public URL for the uploaded file.
   */
  async upload(bucket: Bucket, filePath: string, localUri: string): Promise<UploadResult> {
    // Read file as blob
    const response = await fetch(localUri);
    const blob = await response.blob();

    const contentType = blob.type || "image/jpeg";

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(filePath, blob, {
        contentType,
        upsert: true,
      });

    if (error) throw error;

    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(data.path);

    return {
      publicUrl: urlData.publicUrl,
      path: data.path,
    };
  },

  /**
   * Upload a child avatar. Path: avatars/children/{childId}.jpg
   */
  async uploadChildAvatar(childId: string, localUri: string): Promise<string> {
    const ext = localUri.split(".").pop() || "jpg";
    const path = `children/${childId}.${ext}`;
    const { publicUrl } = await storageService.upload("avatars", path, localUri);
    return publicUrl;
  },

  /**
   * Upload a profile avatar. Path: avatars/profiles/{userId}.jpg
   */
  async uploadProfileAvatar(userId: string, localUri: string): Promise<string> {
    const ext = localUri.split(".").pop() || "jpg";
    const path = `profiles/${userId}.${ext}`;
    const { publicUrl } = await storageService.upload("avatars", path, localUri);
    return publicUrl;
  },

  /**
   * Upload a feeding/growth photo. Path: photos/{childId}/{timestamp}.jpg
   */
  async uploadPhoto(childId: string, localUri: string): Promise<string> {
    const ext = localUri.split(".").pop() || "jpg";
    const path = `${childId}/${Date.now()}.${ext}`;
    const { publicUrl } = await storageService.upload("photos", path, localUri);
    return publicUrl;
  },

  /**
   * Get the public URL for an existing file path.
   */
  getPublicUrl(bucket: Bucket, path: string): string {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  },

  /**
   * Delete a file from storage.
   */
  async remove(bucket: Bucket, paths: string[]): Promise<void> {
    const { error } = await supabase.storage.from(bucket).remove(paths);
    if (error) throw error;
  },
};
