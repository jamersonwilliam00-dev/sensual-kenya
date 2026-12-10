import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, Link2, Loader2, Plus, Star, Trash2, Video, X } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Switch } from '../ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { ProductColor, productImages, videoSource } from '../../lib/product';
import { MAX_IMAGE_MB, MAX_VIDEO_MB, uploadMedia } from './uploadMedia';

const COLOR_PRESETS: ProductColor[] = [
  { name: 'Black', hex: '#111111' },
  { name: 'White', hex: '#f5f5f5' },
  { name: 'Red', hex: '#c81e3a' },
  { name: 'Pink', hex: '#ec4899' },
  { name: 'Purple', hex: '#7e3fbf' },
  { name: 'Blue', hex: '#2563eb' },
  { name: 'Nude', hex: '#d9a988' },
  { name: 'Gold', hex: '#c9a14a' },
];

interface ProductFormProps {
  product: any;
  onSave: (product: any) => void;
  loading: boolean;
  accessToken: string;
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3 rounded-xl border bg-card p-4">
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

export function ProductForm({ product, onSave, loading, accessToken }: ProductFormProps) {
  const [formData, setFormData] = useState<any>(() => ({ store: 'main', inStock: true, ...(product || {}) }));
  const [images, setImages] = useState<string[]>(() => productImages(product || {}));
  const [colors, setColors] = useState<ProductColor[]>(() => product?.colors ?? []);
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [progress, setProgress] = useState<string | null>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const videoInput = useRef<HTMLInputElement>(null);

  const set = (patch: Record<string, unknown>) => setFormData((prev: any) => ({ ...prev, ...patch }));
  const busy = progress !== null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    onSave({
      ...formData,
      image: images[0] ?? '',
      images,
      colors: colors
        .filter((color) => color.name.trim())
        .map((color) => ({ ...color, name: color.name.trim(), image: color.image || undefined })),
    });
  };

  const uploadPhotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const list = Array.from(files).filter((file) => file.type.startsWith('image/'));
    const uploaded: string[] = [];
    for (const [index, file] of list.entries()) {
      setProgress(`Uploading photo ${index + 1} of ${list.length}…`);
      try {
        uploaded.push(await uploadMedia(file, accessToken, 'product'));
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Upload failed');
      }
    }
    setProgress(null);
    if (uploaded.length) {
      setImages((prev) => [...prev, ...uploaded]);
      toast.success(`${uploaded.length} photo${uploaded.length > 1 ? 's' : ''} added`);
    }
    if (photoInput.current) photoInput.current.value = '';
  };

  const uploadVideo = async (file?: File) => {
    if (!file) return;
    setProgress('Uploading video… this can take a minute');
    try {
      set({ video: await uploadMedia(file, accessToken, 'product') });
      toast.success('Video added');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setProgress(null);
      if (videoInput.current) videoInput.current.value = '';
    }
  };

  const addImageUrl = () => {
    const url = imageUrl.trim();
    if (!/^https?:\/\//i.test(url)) {
      toast.error('Paste a full image link starting with https://');
      return;
    }
    setImages((prev) => [...new Set([...prev, url])]);
    setImageUrl('');
  };

  const moveImage = (index: number, by: number) => {
    setImages((prev) => {
      const next = [...prev];
      const target = index + by;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const makeMain = (index: number) => setImages((prev) => [prev[index], ...prev.filter((_, i) => i !== index)]);

  const removeImage = (index: number) => {
    const removed = images[index];
    setImages((prev) => prev.filter((_, i) => i !== index));
    setColors((prev) => prev.map((color) => (color.image === removed ? { ...color, image: undefined } : color)));
  };

  const updateColor = (index: number, patch: Partial<ProductColor>) =>
    setColors((prev) => prev.map((color, i) => (i === index ? { ...color, ...patch } : color)));

  const addColor = (preset?: ProductColor) => {
    if (preset && colors.some((color) => color.name.toLowerCase() === preset.name.toLowerCase())) return;
    setColors((prev) => [...prev, preset ? { ...preset } : { name: '', hex: '#ec4899' }]);
  };

  const video = videoSource(formData.video);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Section title="Basics">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Store</Label>
            <Select value={formData.store || 'main'} onValueChange={(value) => set({ store: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="main">Adult Toys</SelectItem>
                <SelectItem value="lingerie">Lingerie</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Category</Label>
            <Input
              value={formData.category || ''}
              onChange={(e) => set({ category: e.target.value })}
              placeholder="e.g. Vibrators, Bodysuits"
              required
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Product name</Label>
            <Input value={formData.name || ''} onChange={(e) => set({ name: e.target.value })} required />
          </div>
          <div className="space-y-1.5">
            <Label>Price (KSh)</Label>
            <Input
              type="number"
              min={0}
              value={formData.price ?? ''}
              onChange={(e) => set({ price: e.target.value === '' ? '' : Number(e.target.value) })}
              required
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Description</Label>
          <Textarea
            value={formData.description || ''}
            onChange={(e) => set({ description: e.target.value })}
            rows={4}
            placeholder="Material, size, features, how to use…"
          />
        </div>
      </Section>

      <Section
        title={`Photos (${images.length})`}
        hint={`The first photo is the main one shown in the shop. Up to ${MAX_IMAGE_MB}MB each; you can pick several at once.`}
      >
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {images.map((src, index) => (
            <div key={src} className="group relative aspect-square overflow-hidden rounded-lg border bg-muted">
              <img src={src} alt={`Photo ${index + 1}`} className="h-full w-full object-cover" />
              {index === 0 && (
                <span className="absolute left-1.5 top-1.5 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                  Main
                </span>
              )}
              <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-black/60 p-1">
                <button type="button" onClick={() => moveImage(index, -1)} disabled={index === 0} className="rounded p-1 text-white disabled:opacity-30" aria-label="Move left">
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                {index !== 0 && (
                  <button type="button" onClick={() => makeMain(index)} className="rounded p-1 text-white" aria-label="Make main photo">
                    <Star className="h-3.5 w-3.5" />
                  </button>
                )}
                <button type="button" onClick={() => removeImage(index)} className="rounded p-1 text-white" aria-label="Remove photo">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => moveImage(index, 1)} disabled={index === images.length - 1} className="rounded p-1 text-white disabled:opacity-30" aria-label="Move right">
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => photoInput.current?.click()}
            disabled={busy}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-primary/40 text-xs font-medium text-primary transition hover:bg-primary/5 disabled:opacity-50"
          >
            <ImagePlus className="h-6 w-6" />
            Add photos
          </button>
        </div>
        <input
          ref={photoInput}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => uploadPhotos(e.target.files)}
        />
        <div className="flex gap-2">
          <Input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addImageUrl();
              }
            }}
            placeholder="Or paste a photo link (https://…)"
          />
          <Button type="button" variant="outline" onClick={addImageUrl} disabled={!imageUrl.trim()}>
            <Link2 className="mr-1 h-4 w-4" /> Add
          </Button>
        </div>
      </Section>

      <Section title="Video" hint={`Upload a clip (up to ${MAX_VIDEO_MB}MB) or paste a YouTube, TikTok or Vimeo link.`}>
        {video ? (
          <div className="space-y-2">
            <div className="aspect-video overflow-hidden rounded-lg border bg-black">
              {video.kind === 'embed' ? (
                <iframe src={video.src} title="Product video" className="h-full w-full" allow="encrypted-media; picture-in-picture" allowFullScreen />
              ) : (
                <video src={video.src} controls className="h-full w-full" />
              )}
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => set({ video: '' })}>
              <X className="mr-1 h-4 w-4" /> Remove video
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <Button type="button" variant="outline" onClick={() => videoInput.current?.click()} disabled={busy}>
              <Video className="mr-2 h-4 w-4" /> Upload video
            </Button>
            <input
              ref={videoInput}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => uploadVideo(e.target.files?.[0])}
            />
            <div className="flex gap-2">
              <Input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="Or paste a video link" />
              <Button
                type="button"
                variant="outline"
                disabled={!videoUrl.trim()}
                onClick={() => {
                  set({ video: videoUrl.trim() });
                  setVideoUrl('');
                }}
              >
                <Link2 className="mr-1 h-4 w-4" /> Add
              </Button>
            </div>
          </div>
        )}
      </Section>

      <Section
        title={`Colours (${colors.length})`}
        hint="Add the colours this product comes in. Customers pick one before ordering. Link a photo to show it when that colour is picked."
      >
        <div className="flex flex-wrap gap-2">
          {COLOR_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => addColor(preset)}
              className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs hover:border-primary"
            >
              <span className="h-3.5 w-3.5 rounded-full border" style={{ background: preset.hex }} />
              {preset.name}
            </button>
          ))}
          <button type="button" onClick={() => addColor()} className="flex items-center gap-1 rounded-full border border-dashed px-2.5 py-1 text-xs hover:border-primary">
            <Plus className="h-3.5 w-3.5" /> Custom
          </button>
        </div>
        {colors.map((color, index) => (
          <div key={index} className="flex flex-wrap items-center gap-2 rounded-lg border p-2">
            <input
              type="color"
              value={color.hex}
              onChange={(e) => updateColor(index, { hex: e.target.value })}
              className="h-9 w-9 cursor-pointer rounded border-0 bg-transparent p-0"
              aria-label="Colour"
            />
            <Input
              value={color.name}
              onChange={(e) => updateColor(index, { name: e.target.value })}
              placeholder="Colour name"
              className="min-w-[8rem] flex-1"
            />
            <Select
              value={color.image ? String(images.indexOf(color.image)) : 'none'}
              onValueChange={(value) => updateColor(index, { image: value === 'none' ? undefined : images[Number(value)] })}
            >
              <SelectTrigger className="w-[9.5rem]">
                <SelectValue placeholder="Photo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No photo</SelectItem>
                {images.map((src, i) => (
                  <SelectItem key={src} value={String(i)}>
                    <span className="flex items-center gap-2">
                      <img src={src} alt="" className="h-6 w-6 rounded object-cover" /> Photo {i + 1}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button type="button" variant="ghost" size="icon" onClick={() => setColors((prev) => prev.filter((_, i) => i !== index))} aria-label="Remove colour">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </Section>

      <Section title="Visibility">
        <label className="flex items-center justify-between gap-4">
          <span>
            <span className="block text-sm font-medium">Also show in Couples&apos; Collection</span>
            <span className="block text-xs text-muted-foreground">
              Lists this product under Couples on the home page and store, as well as its own category.
            </span>
          </span>
          <Switch checked={!!formData.forCouples} onCheckedChange={(checked) => set({ forCouples: checked })} />
        </label>
        <label className="flex items-center justify-between gap-4">
          <span>
            <span className="block text-sm font-medium">In stock</span>
            <span className="block text-xs text-muted-foreground">Turn off to show the product as sold out.</span>
          </span>
          <Switch checked={formData.inStock !== false} onCheckedChange={(checked) => set({ inStock: checked })} />
        </label>
      </Section>

      <div className="sticky bottom-0 -mx-1 bg-background/95 px-1 pb-1 pt-2 backdrop-blur">
        {progress && (
          <p className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> {progress}
          </p>
        )}
        <Button type="submit" disabled={loading || busy} className="w-full">
          {loading ? 'Saving…' : 'Save Product'}
        </Button>
      </div>
    </form>
  );
}
