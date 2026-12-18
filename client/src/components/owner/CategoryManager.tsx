import { api, type Category } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
const API_BASE_URL = import.meta.env.VITE_API_URL.replace(/\/$/, "");
import { CirclePlus, Pencil, Trash2, X } from "lucide-react";
import { FormEvent, useRef, useState } from "react";
import { toast } from "sonner";
import { IconPicker } from "@/components/owner/IconPicker";
import { useLocale } from "@/contexts/LocaleContext";

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong.";

export default function CategoryManager({
  restaurantId,
  categories,
  refresh,
}: {
  restaurantId: string;
  categories: Category[];
  refresh: () => Promise<void>;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [selectedIcon, setSelectedIcon] = useState("UtensilsCrossed");
  const { t } = useLocale();

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editIcon, setEditIcon] = useState("UtensilsCrossed");
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editKeepImage, setEditKeepImage] = useState(true);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Please select a valid image file (JPEG, PNG, WebP, GIF)");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }
    setImageFile(file);
  };

  async function add(event: FormEvent) {
    event.preventDefault();
    try {
      if (imageFile) {
        const formData = new FormData();
        formData.append("image", imageFile);
        formData.append("kind", "category");
        const url = await api.uploadImage(formData);
        await api.createCategory(restaurantId, {
          name,
          description,
          image: url.url,
          icon: selectedIcon,
          order: categories.length,
        });
        setName("");
        setDescription("");
        setSelectedIcon("UtensilsCrossed");
        setImageFile(null);
        await refresh();
      }
    } catch (error) {
      setError(errorMessage(error));
    }
  }

  const startEdit = (category: Category) => {
    setEditingCategory(category);
    setEditName(category.name);
    setEditDescription(category.description || "");
    setEditIcon(category.icon || "UtensilsCrossed");
    setEditImageFile(null);
    setEditKeepImage(true);
  };

  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    try {
      let imageUrl = editingCategory.image;
      if (!editKeepImage && editImageFile) {
        const formData = new FormData();
        formData.append("image", editImageFile);
        formData.append("kind", "category");
        const uploadRes = await api.uploadImage(formData);
        imageUrl = uploadRes.url;
      }

      if (editingCategory._id) {
        await api.updateCategory(restaurantId, editingCategory._id, {
          name: editName,
          description: editDescription || undefined,
          icon: editIcon,
          image: imageUrl || undefined,
        });
      }
      toast.success("Category updated!");
      setEditingCategory(null);
      await refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <section className="surface mt-5 p-6 sm:p-8">
      <h2 className="font-display text-2xl font-semibold tracking-[-0.02em]">
        {t("owner.categories.title")}
      </h2>
      <form onSubmit={add} className="mt-5 grid gap-3 sm:grid-cols-2">
        <Input
          value={name}
          onChange={event => setName(event.target.value)}
          placeholder={t("owner.categories.name")}
          required
        />
        <Input
          value={description}
          onChange={event => setDescription(event.target.value)}
          placeholder={t("owner.categories.description")}
          required
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          required
          aria-label={t("owner.categories.title")}
          className="rounded-xl border border-input bg-background p-2.5 text-sm text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-brand-soft file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-brand-text"
        />
        <div className="sm:row-span-1">
          <IconPicker
            value={selectedIcon}
            onChange={iconName => setSelectedIcon(iconName)}
          />
        </div>
        <div className="sm:col-span-2">
          <Button type="submit">
            <CirclePlus className="size-4" />
            {t("owner.categories.add")}
          </Button>
        </div>
      </form>
      {error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {categories.length === 0 ? (
        <p className="mt-8 text-center text-sm text-muted-foreground">
          {t("common.noResults")}
        </p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map(category => (
            <div
              className="rounded-xl border border-border bg-background p-4"
              key={category._id}
            >
              {category.image && (
                <img
                  className="mb-3 aspect-video w-full rounded-lg object-cover"
                  src={API_BASE_URL + category.image}
                  alt={category.name}
                />
              )}
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <strong className="block truncate text-sm">
                    {category.name}
                  </strong>
                  {category.description && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                      {category.description}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={t("owner.categories.edit")}
                    onClick={() => startEdit(category)}
                  >
                    <Pencil className="size-4 text-brand-text" />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={t("common.delete")}
                    onClick={async () => {
                      try {
                        if (category?._id) {
                          await api.deleteCategory(restaurantId, category._id);
                          await refresh();
                        }
                      } catch (error) {
                        setError(errorMessage(error));
                      }
                    }}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="surface w-full max-w-md p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold">
                {t("owner.categories.edit")}
              </h3>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setEditingCategory(null)}
                aria-label={t("owner.categories.cancel")}
              >
                <X className="size-4" />
              </Button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <Input
                value={editName}
                onChange={e => setEditName(e.target.value)}
                placeholder={t("owner.categories.name")}
                required
              />
              <Input
                value={editDescription}
                onChange={e => setEditDescription(e.target.value)}
                placeholder={t("owner.categories.description")}
              />
              <IconPicker
                value={editIcon}
                onChange={iconName => setEditIcon(iconName)}
              />
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editKeepImage}
                  onChange={e => setEditKeepImage(e.target.checked)}
                  id="keep-image"
                />
                <label htmlFor="keep-image" className="text-sm">
                  {t("owner.categories.keepImage")}
                </label>
              </div>
              {!editKeepImage && (
                <input
                  type="file"
                  accept="image/*"
                  onChange={e => setEditImageFile(e.target.files?.[0] || null)}
                  className="w-full rounded-xl border border-input bg-background p-2 text-sm"
                />
              )}
              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingCategory(null)}
                >
                  {t("owner.categories.cancel")}
                </Button>
                <Button type="submit">{t("owner.categories.update")}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
