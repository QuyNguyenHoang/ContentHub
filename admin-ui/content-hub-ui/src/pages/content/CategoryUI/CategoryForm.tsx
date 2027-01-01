import { useState, type FormEvent } from "react";
import type { CategoryRequest } from "../../../api/content/category.api";
import Button from "../../../components/admin/Button";
import Field from "../../../components/admin/Field";
import Modal from "../../../components/admin/Modal";
import {
  toSlug,
  type CategoryRow,
} from "../../../features/content/categoryTree";

interface Props {
  /** Để trống khi tạo mới. */
  category?: CategoryRow;
  parentId?: string | null;
  categories: CategoryRow[];
  onSave: (data: CategoryRequest, id?: string) => Promise<void>;
  onClose: () => void;
}

const MAX_LENGTH = 250;

export default function CategoryForm({
  category,
  parentId = null,
  categories,
  onSave,
  onClose,
}: Props) {
  const [form, setForm] = useState({
    name: category?.name ?? "",
    slug: category?.slug ?? "",
    parentId: category ? category.parentId : parentId,
    isActive: category?.isActive ?? true,
    sortOrder: category?.sortOrder?.toString() ?? "",
  });
  // Mục đang có thì giữ nguyên địa chỉ cũ, để liên kết đã chia sẻ không hỏng
  const [slugTouched, setSlugTouched] = useState(Boolean(category));
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);

  const slug = slugTouched ? form.slug : toSlug(form.name);
  const hasChildren = (category?.childCount ?? 0) > 0;
  const parents = categories.filter(
    (item) => !item.parentName && item.id !== category?.id,
  );

  const nameError = form.name.trim() ? "" : "Enter a name";
  const slugError = !slug
    ? "Enter a slug"
    : slug !== toSlug(slug)
      ? "Use only lowercase letters without accents, numbers and -"
      : categories.some(
            (item) => item.slug === slug && item.id !== category?.id,
          )
        ? "Another category already uses this slug"
        : "";

  const change = (next: Partial<typeof form>) =>
    setForm((current) => ({ ...current, ...next }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setChecked(true);
    if (nameError || slugError) return;
    setSaving(true);
    try {
      await onSave(
        {
          name: form.name.trim(),
          slug,
          parentId: form.parentId || null,
          isActive: form.isActive,
          sortOrder: form.sortOrder === "" ? null : Number(form.sortOrder),
        },
        category?.id,
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      kind="drawer"
      title={category ? "Edit category" : "New category"}
      busy={saving}
      onClose={onClose}
      onSubmit={(event) => void submit(event)}
      footer={
        <>
          <Button onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={saving}>
            {saving
              ? "Saving..."
              : category
                ? "Save changes"
                : "Create category"}
          </Button>
        </>
      }
    >
      <div className="ad-form">
        <Field label="Name" required error={checked ? nameError : ""}>
          {(id) => (
            <input
              id={id}
              data-autofocus
              className="ad-input"
              maxLength={MAX_LENGTH}
              aria-invalid={checked && Boolean(nameError)}
              value={form.name}
              onChange={(event) => change({ name: event.target.value })}
            />
          )}
        </Field>
        <Field
          label="Slug"
          required
          error={checked || slugTouched ? slugError : ""}
          hint="The part used in the web address."
        >
          {(id) => (
            <input
              id={id}
              className="ad-input"
              maxLength={MAX_LENGTH}
              aria-invalid={(checked || slugTouched) && Boolean(slugError)}
              value={slug}
              onChange={(event) => {
                setSlugTouched(true);
                change({ slug: event.target.value });
              }}
            />
          )}
        </Field>
        <Field
          label="Parent category"
          hint={
            hasChildren
              ? "This category has subcategories, so it must stay at the top level."
              : "Categories can be two levels deep."
          }
        >
          {(id) => (
            <select
              id={id}
              className="ad-input"
              disabled={hasChildren}
              value={form.parentId ?? ""}
              onChange={(event) =>
                change({ parentId: event.target.value || null })
              }
            >
              <option value="">None (top level)</option>
              {parents.map((parent) => (
                <option key={parent.id} value={parent.id}>
                  {parent.name}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Order" hint="Smaller numbers come first. Optional.">
          {(id) => (
            <input
              id={id}
              type="number"
              min={0}
              max={9999}
              step={1}
              className="ad-input"
              value={form.sortOrder}
              onChange={(event) => change({ sortOrder: event.target.value })}
            />
          )}
        </Field>
        <div className="ad-field">
          <span className="ad-label">Visibility</span>
          <label className="ad-switch">
            <input
              type="checkbox"
              role="switch"
              checked={form.isActive}
              onChange={(event) => change({ isActive: event.target.checked })}
            />
            {form.isActive ? "Visible" : "Hidden"}
          </label>
        </div>
      </div>
    </Modal>
  );
}
