import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Camera, X, ImagePlus, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { getPlanRestrictions, PlanName } from "@/lib/planRestrictions";

interface CotaImageManagerProps {
  cotaId: string;
  ownerId: string;
  currentUserId: string;
  compact?: boolean;
  planName?: PlanName;
}

interface CotaImage {
  id: string;
  image_url: string;
  is_primary: boolean;
}

const CotaImageManager = ({ cotaId, ownerId, currentUserId, compact = false, planName = "basico" }: CotaImageManagerProps) => {
  const [images, setImages] = useState<CotaImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isOwner = currentUserId === ownerId;
  const restrictions = getPlanRestrictions(planName);
  const canAddMore = restrictions.maxPhotos === -1 || images.length < restrictions.maxPhotos;

  useEffect(() => {
    fetchImages();
  }, [cotaId]);

  const fetchImages = async () => {
    const { data } = await supabase
      .from("cota_images")
      .select("*")
      .eq("cota_id", cotaId)
      .order("is_primary", { ascending: false })
      .order("created_at", { ascending: true });
    setImages(data || []);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Check photo limit
    const maxPhotos = restrictions.maxPhotos;
    const available = maxPhotos === -1 ? files.length : Math.max(0, maxPhotos - images.length);
    if (available === 0) {
      toast.error(`Plano ${planName === "basico" ? "Básico" : planName} permite no máximo ${maxPhotos} foto${maxPhotos === 1 ? "" : "s"}. Faça upgrade para adicionar mais.`);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setUploading(true);
    const newImages: CotaImage[] = [];
    const limit = Math.min(files.length, available);

    for (let i = 0; i < limit; i++) {
      const file = files[i];
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} não é uma imagem válida`);
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} excede 5MB`);
        continue;
      }

      const ext = file.name.split(".").pop();
      const fileName = `${cotaId}/${Date.now()}-${i}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("cota-images")
        .upload(fileName, file, { upsert: false });

      if (uploadError) {
        toast.error(`Erro ao enviar ${file.name}: ${uploadError.message}`);
        continue;
      }

      const { data: urlData } = supabase.storage.from("cota-images").getPublicUrl(fileName);
      const imageUrl = urlData.publicUrl;

      const isPrimary = images.length === 0 && newImages.length === 0;

      const { data: imgData, error: insertError } = await supabase
        .from("cota_images")
        .insert({ cota_id: cotaId, image_url: imageUrl, is_primary: isPrimary })
        .select()
        .single();

      if (insertError) {
        toast.error("Erro ao registrar imagem: " + insertError.message);
      } else if (imgData) {
        newImages.push(imgData);
      }
    }

    if (newImages.length > 0) {
      setImages((prev) => [...prev, ...newImages]);
      toast.success(`${newImages.length} imagem(ns) enviada(s)!`);
    }
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDelete = async (image: CotaImage) => {
    // Extract path from URL
    const urlParts = image.image_url.split("/cota-images/");
    const filePath = urlParts[urlParts.length - 1];

    await supabase.storage.from("cota-images").remove([filePath]);
    await supabase.from("cota_images").delete().eq("id", image.id);

    const remaining = images.filter((img) => img.id !== image.id);

    // If deleted the primary, set next as primary
    if (image.is_primary && remaining.length > 0) {
      await supabase.from("cota_images").update({ is_primary: true }).eq("id", remaining[0].id);
      remaining[0].is_primary = true;
    }

    setImages(remaining);
    toast.success("Imagem removida");
  };

  const setPrimary = async (image: CotaImage) => {
    // Unset current primary
    await supabase.from("cota_images").update({ is_primary: false }).eq("cota_id", cotaId);
    await supabase.from("cota_images").update({ is_primary: true }).eq("id", image.id);
    setImages((prev) =>
      prev.map((img) => ({ ...img, is_primary: img.id === image.id }))
    );
    toast.success("Imagem principal definida");
  };

  const primaryImage = images.find((img) => img.is_primary) || images[0];

  // Compact card preview mode
  if (compact) {
    return (
      <div className="relative w-full aspect-video rounded-t-lg overflow-hidden bg-secondary">
        {primaryImage ? (
          <img
            src={primaryImage.image_url}
            alt="Cota"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Camera className="h-8 w-8 text-muted-foreground/30" />
          </div>
        )}
        {images.length > 1 && (
          <div className="absolute bottom-2 right-2 bg-foreground/70 text-background text-[10px] font-bold px-1.5 py-0.5 rounded-md">
            +{images.length - 1}
          </div>
        )}
      </div>
    );
  }

  // Full management mode
  return (
    <div className="space-y-3">
      {/* Plan photo limit indicator */}
      {isOwner && restrictions.maxPhotos !== -1 && (
        <div className={cn(
          "flex items-center gap-2 text-xs px-3 py-2 rounded-lg border",
          images.length >= restrictions.maxPhotos
            ? "bg-destructive/10 border-destructive/20 text-destructive"
            : "bg-secondary/60 border-border/40 text-muted-foreground"
        )}>
          {images.length >= restrictions.maxPhotos
            ? <Lock className="h-3.5 w-3.5 shrink-0" />
            : <Camera className="h-3.5 w-3.5 shrink-0" />}
          <span>
            {images.length >= restrictions.maxPhotos
              ? <>Limite atingido ({restrictions.maxPhotos} fotos — plano Básico). <strong className="text-foreground">Faça upgrade para adicionar mais.</strong></>
              : <>{images.length}/{restrictions.maxPhotos} foto{restrictions.maxPhotos !== 1 ? "s" : ""} (plano Básico)</>}
          </span>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2">
        {images.map((img, i) => (
          <div
            key={img.id}
            className={cn(
              "relative group aspect-square rounded-lg overflow-hidden border-2 cursor-pointer",
              img.is_primary ? "border-accent" : "border-border/50"
            )}
            onClick={() => { setViewerIndex(i); setViewerOpen(true); }}
          >
            <img src={img.image_url} alt="" className="w-full h-full object-cover" />
            {isOwner && (
              <div className="absolute inset-0 bg-foreground/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                {!img.is_primary && (
                  <button
                    onClick={(e) => { e.stopPropagation(); setPrimary(img); }}
                    className="bg-accent text-accent-foreground text-[10px] px-2 py-1 rounded-md font-medium"
                  >
                    Principal
                  </button>
                )}
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(img); }}
                  className="bg-destructive text-destructive-foreground p-1 rounded-md"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
            {img.is_primary && (
              <span className="absolute top-1 left-1 bg-accent text-accent-foreground text-[9px] font-bold px-1.5 py-0.5 rounded">
                Principal
              </span>
            )}
          </div>
        ))}

        {isOwner && canAddMore && (
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="aspect-square rounded-lg border-2 border-dashed border-border hover:border-accent/50 flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-accent transition-colors"
          >
            {uploading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <ImagePlus className="h-5 w-5" />
                <span className="text-[10px]">Adicionar</span>
              </>
            )}
          </button>
        )}

        {isOwner && !canAddMore && (
          <div className="aspect-square rounded-lg border-2 border-dashed border-border/30 flex flex-col items-center justify-center gap-1 text-muted-foreground/40 cursor-not-allowed">
            <Lock className="h-5 w-5" />
            <span className="text-[10px] text-center px-1">Upgrade para mais fotos</span>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleUpload}
      />

      {/* Lightbox viewer */}
      {viewerOpen && images[viewerIndex] && (
        <div
          className="fixed inset-0 z-[100] bg-foreground/90 flex items-center justify-center"
          onClick={() => setViewerOpen(false)}
        >
          <button
            className="absolute top-4 right-4 text-background hover:text-accent"
            onClick={() => setViewerOpen(false)}
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={images[viewerIndex].image_url}
            alt=""
            className="max-w-[90vw] max-h-[85vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
          {images.length > 1 && (
            <div className="absolute bottom-6 flex gap-2">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => { e.stopPropagation(); setViewerIndex(i); }}
                  className={cn(
                    "w-2.5 h-2.5 rounded-full transition-colors",
                    i === viewerIndex ? "bg-accent" : "bg-background/50"
                  )}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CotaImageManager;
