const MAX_SIDE = 1600;

/** Thu nhỏ và nén ảnh để vừa chỗ lưu của trình duyệt. */
export const shrinkPhoto = async (file: File) => {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas.toDataURL("image/webp", 0.7);
};
