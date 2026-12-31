import type { SyntheticEvent } from "react";

export const DEFAULT_AVATAR =
  "https://res.cloudinary.com/dg2ztzhrt/image/upload/v1775028937/penguin_qkob1d.jpg";

/** Avatar hỏng (API có thể trả về "No Avatar") thì thay bằng ảnh mặc định. */
export const showDefaultAvatar = (event: SyntheticEvent<HTMLImageElement>) => {
  const image = event.currentTarget;
  if (image.src !== DEFAULT_AVATAR) image.src = DEFAULT_AVATAR;
};
