# ContentHub

ContentHub là nền tảng viết, duyệt và chia sẻ bài viết. Dự án gồm một REST API (.NET 8) và một ứng dụng web (React) cho cả người đọc lẫn quản trị viên.

## Chức năng

**Người dùng**

- Đăng ký, xác nhận email, đăng nhập bằng mật khẩu hoặc Google (Auth0)
- Viết bài với trình soạn thảo, tự lưu nháp và gửi duyệt
- Đọc bài, bình luận theo thời gian thực, thả cảm xúc, theo dõi tác giả
- Hồ sơ cá nhân, portfolio và tải CV lên

**Quản trị viên**

- Dashboard: số liệu, biểu đồ, bài chờ duyệt, xuất CSV
- Duyệt, từ chối, xóa và khôi phục bài viết
- Quản lý danh mục, series, thẻ, bình luận và người dùng
- Quản lý vai trò và phân quyền chi tiết

## Công nghệ

| Phần | Công nghệ |
|---|---|
| Backend | ASP.NET Core 8, Entity Framework Core 8, ASP.NET Identity, SignalR, AutoMapper, Swagger |
| Database | PostgreSQL (Supabase) |
| Frontend | React 19, TypeScript, Vite, Redux Toolkit, React Router 7, CoreUI, Tiptap |
| Dịch vụ ngoài | Auth0 (đăng nhập Google), Cloudinary (lưu ảnh), SMTP (gửi email) |

## Cấu trúc thư mục

```text
ContentHub/
├── ContentHub.Api/              Controller, phân quyền, SignalR hub, cấu hình khởi động
├── ContentHub.Application/      DTO, interface của repository và service, tiện ích
├── ContentHub.Domain/           Entity, hằng số, danh sách quyền
├── ContentHub.Infrastructure/   DbContext, migration, repository, gửi email, tạo token
├── admin-ui/content-hub-ui/     Ứng dụng web
│   └── src/
│       ├── api/                 Gọi API, chia theo nghiệp vụ
│       ├── components/          Thành phần dùng chung và khung giao diện
│       ├── config/              Cấu hình axios
│       ├── features/            Lấy dữ liệu và xử lý nghiệp vụ của từng trang
│       ├── pages/               Phần hiển thị
│       └── routes/              Khai báo đường dẫn
├── ContentHub.sln
└── Dockerfile                   Đóng gói backend
```

Hướng phụ thuộc giữa các project:

```text
Api ──► Infrastructure ──► Application ──► Domain
```

## Yêu cầu

- .NET SDK 8
- Node.js 20.19 trở lên (hoặc từ 22.12) và Yarn 1
- Một database PostgreSQL
- Tài khoản Cloudinary (backend cần để upload ảnh)

## Cài đặt

```bash
git clone https://github.com/QuyNguyenHoang/ContentHub.git
cd ContentHub
```

### 1. Cấu hình backend

Tạo file `ContentHub.Api/.env`. File này đã được git bỏ qua.

```dotenv
DB_PASSWORD=

# Cloudinary
KEY_NAME=
API_KEY=
API_SECRET=

# JWT: chuỗi ngẫu nhiên, tối thiểu 32 ký tự
JwtTokenSettings__Key=

# Email
EmailSettings__FromEmail=
EmailSettings__Password=
```

| Biến | Ý nghĩa |
|---|---|
| `DB_PASSWORD` | Mật khẩu PostgreSQL |
| `KEY_NAME`, `API_KEY`, `API_SECRET` | Cloud name, API key và API secret của Cloudinary |
| `JwtTokenSettings__Key` | Khóa ký token đăng nhập |
| `EmailSettings__FromEmail`, `EmailSettings__Password` | Tài khoản SMTP. Với Gmail, dùng App Password |

Biến môi trường được ưu tiên hơn giá trị trong `appsettings.json`.

Máy chủ, cổng, tên database và tài khoản PostgreSQL hiện khai báo trong `ContentHub.Api/Program.cs`. Nếu dùng database riêng, hãy sửa các giá trị đó trước khi chạy. `ConnectionStrings:DefaultConnection` chưa được sử dụng.

### 2. Chạy backend

> **Lưu ý:** mỗi lần khởi động, backend tự chạy migration và thêm dữ liệu ban đầu vào database đang cấu hình. Hãy chắc chắn bạn không trỏ nhầm vào database production.

```bash
cd ContentHub.Api
dotnet run --launch-profile https
```

- API: `https://localhost:7202` hoặc `http://localhost:5049`
- Swagger: `https://localhost:7202/swagger`

### 3. Chạy frontend

Đặt địa chỉ API trong `admin-ui/content-hub-ui/.env`:

```dotenv
VITE_API_URL=https://localhost:7202
```

File này đang được git theo dõi, vì vậy chỉ đặt giá trị công khai và không commit địa chỉ trên máy cá nhân.

```bash
cd admin-ui/content-hub-ui
yarn install
yarn start
```

Mở `http://localhost:5173`. Backend chỉ cho phép trình duyệt gọi từ địa chỉ này và từ trang production. Muốn thêm địa chỉ khác, sửa chính sách `ContentHubPolicy` trong `Program.cs`.

## Lệnh thường dùng

| Lệnh | Chạy tại | Tác dụng |
|---|---|---|
| `dotnet build` | thư mục gốc | Build backend |
| `yarn start` | `admin-ui/content-hub-ui` | Chạy frontend khi phát triển |
| `yarn build` | `admin-ui/content-hub-ui` | Kiểm tra kiểu và build vào `dist/` |
| `yarn lint` | `admin-ui/content-hub-ui` | Kiểm tra code |
| `yarn preview` | `admin-ui/content-hub-ui` | Xem thử bản build |

Tạo migration mới từ thư mục gốc (cần công cụ `dotnet-ef`):

```bash
dotnet ef migrations add TenMigration --project ContentHub.Infrastructure --startup-project ContentHub.Api
```

Không đổi tên hoặc xóa migration đã chạy trên production, vì database theo dõi chúng theo tên.

Dự án chưa có kiểm thử tự động.

## API

Danh sách đầy đủ có trong Swagger. Các nhóm chính:

| Đường dẫn | Nội dung |
|---|---|
| `/api/admin/auth` | Đăng ký, đăng nhập, làm mới token, đăng xuất |
| `/admin/api/posts` | Bài viết và quy trình duyệt |
| `/admin/api/post_activity_logs` | Lịch sử duyệt bài |
| `/api/categories`, `/api/series`, `/api/tags` | Phân loại nội dung |
| `/api/comments`, `/api/reactions`, `/api/follow` | Tương tác |
| `/api/portfolio/me` | Portfolio và CV của người đang đăng nhập |
| `/api/users`, `/api/roles` | Người dùng và phân quyền |
| `/api/admin/analytic/users` | Số liệu cho dashboard |
| `/api/media` | Tải ảnh lên |
| `/hubs/comments` | Kênh SignalR cho bình luận thời gian thực |

API dùng token dạng `Authorization: Bearer <token>`. Khi API trả lỗi, phần lớn phản hồi có dạng `{ "message": "..." }`.

## Triển khai

**Backend (Docker)**

```bash
docker build -t contenthub-api .
docker run -p 8080:8080 --env-file ContentHub.Api/.env contenthub-api
```

Container lắng nghe ở cổng 8080. Trên máy chủ, hãy đặt các biến ở bước 1 bằng phần quản lý biến môi trường của nhà cung cấp.

**Frontend (Vercel)**

- Root directory: `admin-ui/content-hub-ui`
- Build command: `yarn build`
- Output directory: `dist`
- Biến môi trường: `VITE_API_URL`

`vercel.json` đã chuyển mọi đường dẫn về `index.html` để React Router xử lý. Khi đổi tên miền, cập nhật cả CORS trong `Program.cs` và danh sách URL được phép trong Auth0.

## Quy ước đặt tên

| Loại | Quy ước | Ví dụ |
|---|---|---|
| File và class C# | PascalCase, tên file trùng tên class | `PostRepository.cs` |
| Namespace C# | Theo thư mục | `ContentHub.Application.Extensions` |
| Component React | PascalCase | `AdminLayout.tsx` |
| Hook | Bắt đầu bằng `use` | `useClickOutside.ts` |
| File gọi API | `<tên>.api.ts` | `post.api.ts` |

## Bảo mật

- Không commit mật khẩu, khóa JWT hoặc API secret. Dùng `.env` khi phát triển và biến môi trường khi triển khai.
- Nếu một giá trị bí mật từng được commit, hãy đổi giá trị đó. Xóa khỏi code là chưa đủ vì lịch sử git vẫn còn lưu.
