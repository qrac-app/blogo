import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

type ImageItem = {
  src: string;
  alt?: string;
  label?: string;
};

type Props = {
  title?: string;
  images: ImageItem[];
  emptyLabel?: string;
};

export function ImageGallery({ title = "Images", images, emptyLabel = "No images yet" }: Props) {
  return (
    <Card className="border shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {images.length === 0 ? (
          <p className="text-sm text-slate-500">{emptyLabel}</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((img, idx) => (
              <div
                key={`${img.src}-${idx}`}
                className="overflow-hidden rounded-lg border bg-slate-50"
              >
                <img src={img.src} alt={img.alt ?? img.label ?? "Image"} className="h-40 w-full object-cover" />
                {img.label && (
                  <div className="border-t px-3 py-2 text-xs text-slate-700">{img.label}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
