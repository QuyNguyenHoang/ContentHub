# Tiến độ Content Hub (frontend)

Nhắn "tiếp tục" thì đọc file này và làm tiếp từ mục **Còn lại**.

Trạng thái từng chức năng nằm ở `src/config/features/catalog.ts`. Xem trên web ở `/roadmap`.

## Đã xong

Cả 10 bước. Bước 10 đã rà từng mục của phần C.

| Nhóm                    | Ready                                                                                     | Soon                                                                                            |
| ----------------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 1. Khung giao diện      | Menu thu gọn, ghim, điều hướng điện thoại, breadcrumb                                     |                                                                                                 |
| 2. Trang chủ            | Các khối bật, tắt, đổi thứ tự, đổi kiểu                                                   | Trang giới thiệu cho khách, nhận tin                                                            |
| 3. Đăng nhập            | Mật khẩu, Google, đăng ký hai bước, nhớ tên, đăng nhập lại khi hết phiên                  | GitHub, quên mật khẩu, gửi lại email, 2 lớp, passkey, thiết bị                                  |
| 4. Hồ sơ                | Sửa thông tin, cắt ảnh, theo dõi                                                          | Hồ sơ công khai, ảnh bìa, chặn, quyền xem, hoạt động                                            |
| 5. Danh sách bài        | Tìm, lọc, sắp xếp, bốn kiểu xem, lưu bộ lọc                                               | Bài của tôi                                                                                     |
| 6. Đọc bài              | Mục lục, nghe, tô sáng, trích đoạn, chú thích, code màu, QR, in                           | Chuỗi bài                                                                                       |
| 7. Soạn bài             | Khối, công thức, video, chú thích, kéo thả, Markdown, tự lưu, xem trước                   | Thư viện ảnh, file, thẻ liên kết, danh mục, slug, hẹn giờ, phiên bản, cùng soạn                 |
| 8. Lịch nội dung        | Lịch, Kanban, nhắc việc (lưu trên trình duyệt)                                            |                                                                                                 |
| 9. Bình luận            | Nhiều cấp, thích, emoji, hoàn tác xóa, realtime                                           | Sửa, ghim, báo cáo, ảnh, nhắc tên, đang nhập                                                    |
| 10. Kho media           |                                                                                           | Toàn bộ                                                                                         |
| 11. Xem, sửa media      | Sửa ảnh, xem video với file trên máy                                                      | Trình chiếu, so sánh, danh sách phát trong kho                                                  |
| 12. Chia sẻ             | Mã QR, chép liên kết                                                                      | Link có quyền, mời, thu hồi                                                                     |
| 13. CV                  | Năm mẫu, nhiều phiên bản, so từ khóa, JSON, in A4                                         | Thống kê lượt xem                                                                               |
| 14. Dự án               | Lọc, timeline, trang chi tiết, trình chiếu                                                |                                                                                                 |
| 15. Nhà tuyển dụng      | vCard                                                                                     | Trang công khai, liên hệ, đặt lịch, thư giới thiệu                                              |
| 16. Ghi chú             | Ghi chú, việc, dấu trang, code, bộ sưu tập                                                | Tài liệu                                                                                        |
| 17. Thông báo, tin nhắn |                                                                                           | Toàn bộ                                                                                         |
| 18. Quản trị            | Tổng quan, bảng, bài, bình luận, danh mục, thẻ, người dùng, vai trò, xem thử theo vai trò | Truy cập, nhật ký chung, vi phạm, từ cấm, mời, gộp thẻ, media, sao lưu, webhook, khóa API, menu |
| 19. Tùy chỉnh           | Màu, font, ảnh nền, hẹn giờ, PWA, offline, trợ giúp                                       | Tiếng Anh, góp ý                                                                                |
| 20. Trợ lý AI           |                                                                                           | Toàn bộ                                                                                         |

## Còn lại

- Tiếng Anh cho toàn bộ giao diện: không cần API, chỉ là chưa dịch. Đăng nhập, đăng ký, Tài khoản
  và Hồ sơ nghề nghiệp đang viết bằng tiếng Anh, khu quản trị cũng vậy.
- Hồ sơ nghề nghiệp, đăng nhập và đăng ký chỉ có nền sáng.
- Các mục Soon khác chờ API bên dưới.

## API cần làm

Mọi API cần kiểm tra đăng nhập và quyền ở máy chủ. Danh sách trả về dạng
`{ results, pageCount, rowCount }` như các API hiện có. Lỗi trả `{ message, errors? }`.
Đây là đề xuất, chưa API nào tồn tại.

### Trang chủ, tài khoản, hồ sơ

| API                                       | Request                                       | Response                                                      |
| ----------------------------------------- | --------------------------------------------- | ------------------------------------------------------------- |
| GET /api/portfolio/public/{username}      |                                               | Hồ sơ chủ nhân cho phép xem, 404 nếu ẩn                       |
| GET /api/posts/public                     | `?username&pageNumber&pageSize`               | Danh sách bài đã đăng                                         |
| POST /api/newsletter/subscribe            | `{ email }`                                   | 202, gửi email xác nhận                                       |
| POST /api/admin/auth/github               | `{ code, redirectUri }`                       | `{ token }`, cookie làm mới                                   |
| POST /api/admin/auth/forgot-password      | `{ email }`                                   | 202 dù email có hay không                                     |
| POST /api/admin/auth/reset-password       | `{ email, token, newPassword }`               | 204                                                           |
| POST /api/admin/auth/resend-confirm-email | `{ email }`                                   | `{ retryAfterSeconds }`                                       |
| POST /api/account/2fa/setup               |                                               | `{ otpauthUrl, secret }`                                      |
| POST /api/account/2fa/verify              | `{ code }`                                    | `{ recoveryCodes: string[] }`                                 |
| POST /api/account/passkeys                | `{ credential }` theo WebAuthn                | `{ id, name, createdAt }`                                     |
| GET /api/account/sessions                 |                                               | `[{ id, device, ip, lastSeenAt, current }]`                   |
| DELETE /api/account/sessions/{id}         |                                               | 204                                                           |
| GET /api/account/login-history            | `?pageNumber`                                 | Danh sách `{ at, ip, device, success }`                       |
| GET /api/profiles/{username}              |                                               | `{ username, fullName, bio, avatar, cover, location, links }` |
| PUT /api/profiles/me                      | `{ bio, cover, location, links, visibility }` | Hồ sơ mới                                                     |
| POST /api/blocks/{userId}                 |                                               | 204                                                           |

### Bài viết và bình luận

| API                                     | Request                                                                     | Response                                             |
| --------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------- |
| GET /admin/api/posts/mine               | `?status&pageNumber&pageSize`                                               | Danh sách bài kèm `rejectReason`                     |
| GET /api/posts/{id}/series              |                                                                             | `{ id, name, posts: [{ id, slug, name }] }`          |
| PUT /admin/api/posts/{id} (thêm trường) | `{ categoryId, seriesId, slug, seoDescription, visibility, allowComments }` | Bài mới                                              |
| PUT /admin/api/posts/{id}/schedule      | `{ publishAt }`                                                             | 204                                                  |
| GET /admin/api/posts/{id}/versions      |                                                                             | `[{ id, savedAt, author, content }]`                 |
| Hub /hubs/post-editing                  | `Join(postId)`, `Change(delta)`                                             | `Changed`, `Editors`                                 |
| POST /api/files                         | `multipart: file`                                                           | `{ id, url, name, size }`                            |
| GET /api/link-preview                   | `?url`                                                                      | `{ title, description, image }`, chặn địa chỉ nội bộ |
| PUT /api/comments/{id}                  | `{ content }`                                                               | Bình luận mới                                        |
| POST /api/comments/{id}/pin             | `{ pinned }`                                                                | 204                                                  |
| POST /api/comments/{id}/report          | `{ reason }`                                                                | 202                                                  |
| Hub /hubs/comments (thêm)               | `Typing(postId)`                                                            | `UserTyping { userName }`                            |

### Media và chia sẻ

| API                           | Request                                                          | Response                                                                    |
| ----------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------- |
| GET /api/media                | `?folderId&type&pageNumber&pageSize`                             | Danh sách `{ id, url, name, type, size, width, height, createdAt, usedIn }` |
| POST /api/media               | `multipart: file, folderId`                                      | Media mới                                                                   |
| PUT /api/media/{id}           | `{ name, folderId, tags, favorite }`                             | Media mới                                                                   |
| DELETE /api/media             | `{ ids }`                                                        | `{ deletedCount }`                                                          |
| GET, POST /api/media/folders  | `{ name, parentId }`                                             | Cây thư mục, hoặc thư mục mới                                               |
| GET /api/media/usage          |                                                                  | `{ total, limit, byType }`                                                  |
| GET, POST /api/albums         | `{ name, coverId, rules? }`                                      | Danh sách, hoặc album mới                                                   |
| PUT /api/albums/{id}/items    | `{ mediaIds }` theo thứ tự                                       | 204                                                                         |
| GET, POST /api/playlists      | `{ name, mediaIds }`                                             | Danh sách, hoặc danh sách phát mới                                          |
| GET, POST /api/shares         | `{ targetType, targetId, role, password?, expiresAt?, emails? }` | Danh sách, hoặc `{ id, token, url }`                                        |
| PUT, DELETE /api/shares/{id}  | Các trường muốn đổi                                              | Link mới, hoặc 204                                                          |
| POST /api/shares/{token}/open | `{ password? }`                                                  | Nội dung và quyền, 410 khi hết hạn                                          |

### Nghề nghiệp, tài liệu, thông báo

| API                                        | Request                                   | Response                                               |
| ------------------------------------------ | ----------------------------------------- | ------------------------------------------------------ |
| POST /api/contact                          | `{ username, name, email, message }`      | 202, giới hạn số lần gửi                               |
| GET, POST /api/interviews                  | `{ username, startsAt, timeZone, email }` | Giờ trống, hoặc lịch mới                               |
| GET, POST /api/document/me                 | `multipart: file`                         | Danh sách, hoặc tài liệu mới                           |
| GET /api/document/me/{id}/file             |                                           | File                                                   |
| PUT /api/document/me/{id}/name             | `{ name }`                                | Tài liệu mới                                           |
| DELETE /api/document/me/{id}               |                                           | 204                                                    |
| GET /api/notifications                     | `?unread&pageNumber`                      | Danh sách `{ id, type, text, url, readAt, createdAt }` |
| PUT /api/notifications/read                | `{ ids }` hoặc `{ all: true }`            | 204                                                    |
| GET, PUT /api/notifications/settings       | `{ channels, quietFrom, quietTo }`        | Cài đặt                                                |
| Hub /hubs/notifications                    |                                           | `Notification`                                         |
| GET, POST /api/conversations               | `{ userId }`                              | Danh sách, hoặc hội thoại mới                          |
| GET, POST /api/conversations/{id}/messages | `{ text, fileIds }`                       | Danh sách, hoặc tin mới                                |
| Hub /hubs/messages                         | `Read(conversationId)`                    | `Message`, `Seen`                                      |

### Quản trị, góp ý, AI

| API                                  | Request                         | Response                                      |
| ------------------------------------ | ------------------------------- | --------------------------------------------- |
| GET /api/admin/analytic/traffic      | `?from&to`                      | `{ sources, devices, daily }`                 |
| GET /api/admin/analytic/search-terms | `?from&to`                      | `[{ term, count }]`                           |
| GET /api/admin/audit-logs            | `?userId&action&pageNumber`     | Danh sách `{ at, user, action, target }`      |
| GET /api/admin/reports               | `?status&pageNumber`            | Danh sách báo cáo                             |
| PUT /api/admin/reports/{id}          | `{ status, note }`              | 204                                           |
| GET, PUT /api/admin/banned-words     | `{ words }`                     | `{ words }`                                   |
| POST /api/admin/invitations          | `{ email, roleId }`             | 202                                           |
| POST /api/tags/{id}/merge            | `{ intoId }`                    | `{ movedPosts }`                              |
| GET, DELETE /api/admin/media         | `?userId&pageNumber`, `{ ids }` | Danh sách, `{ deletedCount }`                 |
| GET, POST /api/admin/backups         |                                 | Danh sách, hoặc 202                           |
| GET, POST /api/admin/webhooks        | `{ url, events }`               | Danh sách, hoặc `{ id, secret }` hiện một lần |
| GET, POST /api/admin/api-keys        | `{ name, scopes }`              | Danh sách, hoặc `{ id, key }` hiện một lần    |
| GET, PUT /api/admin/settings         | `{ maintenance, message }`      | Cài đặt                                       |
| GET, PUT /api/admin/menus            | `{ items }`                     | `{ items }`                                   |
| GET, POST /api/admin/redirects       | `{ from, to, permanent }`       | Danh sách, hoặc mục mới                       |
| POST /api/feedback                   | `{ message, page }`             | 202                                           |
| POST /api/ai/chat                    | `{ messages }`                  | Chữ trả về dần (SSE)                          |
| POST /api/ai/rewrite                 | `{ text, action, tone? }`       | `{ text }`                                    |
| POST /api/ai/seo                     | `{ title, content }`            | `{ description, tags }`                       |
