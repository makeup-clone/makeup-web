import { useTranslation } from "react-i18next";
import {type ChangeEvent, useRef} from "react";
import {ChevronLeft, ChevronRight, ImagePlus, X} from "lucide-react";
import type {ProductImageItem} from "../../interfaces/IProduct/IProductForm.ts";

interface ProductImagesEditorProps {
    images: ProductImageItem[];
    onChange: (images: ProductImageItem[]) => void;
    maxImages: number;
    maxFileMb: number;
    error?: string;
    onFileError: (message: string | null) => void;
}

// Нові зображення API додає після наявних, тому переміщення можливе лише в межах своєї групи
export const ProductImagesEditor = ({images, onChange, maxImages, maxFileMb, error, onFileError}: ProductImagesEditorProps) => {
    const { t } = useTranslation("admin");
    const inputRef = useRef<HTMLInputElement | null>(null);

    const handleFiles = (e: ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files ?? []);
        e.target.value = "";
        if (files.length === 0) return;

        const valid = files.filter((f) => f.type.startsWith("image/") && f.size <= maxFileMb * 1024 * 1024);
        const free = maxImages - images.length;
        const accepted = valid.slice(0, Math.max(0, free));

        if (valid.length !== files.length) {
            onFileError(t("imagesEditor.errors.invalidOrTooLarge", { maxMb: maxFileMb }));
        } else if (accepted.length < valid.length) {
            onFileError(t("imagesEditor.errors.maxImagesExceeded", { maxImages }));
        } else {
            onFileError(null);
        }

        const added: ProductImageItem[] = accepted.map((file) => ({
            kind: "new",
            key: crypto.randomUUID(),
            file,
            url: URL.createObjectURL(file),
        }));
        onChange([...images, ...added]);
    };

    const handleRemove = (item: ProductImageItem) => {
        if (item.kind === "new") URL.revokeObjectURL(item.url);
        onChange(images.filter((i) => i.key !== item.key));
    };

    const handleMove = (index: number, direction: -1 | 1) => {
        const target = index + direction;
        if (target < 0 || target >= images.length || images[target].kind !== images[index].kind) return;
        const next = [...images];
        [next[index], next[target]] = [next[target], next[index]];
        onChange(next);
    };

    return (
        <div>
            <div className="grid grid-cols-[repeat(auto-fill,128px)] justify-center gap-3.5">
                {images.map((item, index) => (
                    <div key={item.key} className="group relative size-32 overflow-hidden rounded-xl border border-sand bg-white">
                        <img src={item.url} alt="" className="size-full object-contain"/>

                        {index === 0 && (
                            <span className="absolute left-1.5 top-1.5 rounded-full bg-olive px-2 py-0.5 text-[10px] text-cream-light">
                                {t("imagesEditor.badges.main")}
                            </span>
                        )}
                        {item.kind === "new" && (
                            <span className="absolute bottom-1.5 left-1.5 rounded-full bg-cream px-2 py-0.5 text-[10px] text-olive">
                                {t("imagesEditor.badges.new")}
                            </span>
                        )}

                        <button
                            type="button"
                            onClick={() => handleRemove(item)}
                            aria-label={t("imagesEditor.actions.remove")}
                            title={t("imagesEditor.actions.remove")}
                            className="absolute right-1.5 top-1.5 cursor-pointer rounded-full bg-white/90 p-0.5 text-danger transition hover:bg-danger hover:text-white"
                        >
                            <X className="size-3.5"/>
                        </button>

                        <div className="absolute bottom-1.5 right-1.5 flex gap-1 opacity-0 transition group-hover:opacity-100">
                            <button
                                type="button"
                                onClick={() => handleMove(index, -1)}
                                disabled={index === 0 || images[index - 1].kind !== item.kind}
                                aria-label={t("imagesEditor.actions.moveLeft")}
                                className="cursor-pointer rounded-full bg-cream-light p-0.5 text-olive transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft className="size-3.5"/>
                            </button>
                            <button
                                type="button"
                                onClick={() => handleMove(index, 1)}
                                disabled={index === images.length - 1 || images[index + 1].kind !== item.kind}
                                aria-label={t("imagesEditor.actions.moveRight")}
                                className="cursor-pointer rounded-full bg-cream-light  p-0.5 text-olive transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronRight className="size-3.5"/>
                            </button>
                        </div>
                    </div>
                ))}

                {images.length < maxImages && (
                    <button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                        className="flex size-32 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-olive/40 bg-white text-xs text-olive transition hover:bg-cream"
                    >
                        <ImagePlus className="size-5"/>
                        {t("imagesEditor.actions.add")}
                    </button>
                )}
            </div>

            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFiles}
                className="hidden"
            />

            <p className="mt-2 text-xs text-olive/65">
                {t("imagesEditor.helper", { current: images.length, max: maxImages })}
            </p>
            {error && <p role="alert" className="mt-1 text-xs text-red-500">{error}</p>}
        </div>
    );
};
