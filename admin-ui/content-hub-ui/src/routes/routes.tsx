import { lazy } from "react";
import { Navigate } from "react-router-dom";
import DefaultLayout from "../components/layouts/AdminLayout";
import UserLayout from "../components/layouts/UserLayout";
import LoginComponent from "../features/auth/LoginComponent";
import AdminGuard from "../api/extensions/AdminGuard";
import RegisterComponent from "../features/auth/RegisterComponent";
import UserGuard from "../api/extensions/UserGuard";
import RoleManagement from "../features/system/RoleManagement";
import PermissionManagement from "../features/system/PermissionManagement";
import NewUser from "../pages/system/User/NewUser";
import { soonPages } from "../config/features";
import { SHOW_SOON_TO_GUESTS } from "../config/soon/places";
const SoonPage = lazy(() => import("../pages/soon/SoonPage"));
const HubIndex = lazy(() => import("../pages/hub/HubIndex"));
const HubGroup = lazy(() => import("../pages/hub/HubGroup"));
const HubItemPage = lazy(() => import("../pages/hub/HubItemPage"));
const RoadmapItemPage = lazy(() => import("../pages/hub/RoadmapItemPage"));
const AdminRoadmap = lazy(() => import("../pages/roadmap/AdminRoadmap"));
const Roadmap = lazy(() => import("../pages/roadmap/Roadmap"));
const NotFoundPage = lazy(() => import("../pages/ErrorPage/NotFoundPage"));
const ForbiddenPage = lazy(() => import("../pages/ErrorPage/ForbiddenPage"));
const Profile = lazy(() => import("../features/account/ProfileComponent"));
const CategoryManagement = lazy(
  () => import("../features/content/CategoryComponent"),
);
const CommentManagement = lazy(
  () => import("../features/content/CommentManagement"),
);
const Home = lazy(() => import("../pages/home/Home"));
const ContentHub = lazy(() => import("../pages/home/ContentHub"));
const ApiTest = lazy(() => import("../features/test/ApiTest"));
const Dashboard = lazy(
  () => import("../features/dashboard/DashboardComponent"),
);
const TagList = lazy(() => import("../features/content/TagComponent"));
const SeriesList = lazy(() => import("../features/content/SeriesComponent"));
const PostList = lazy(() => import("../features/content/PostComponent"));
const NewPost = lazy(() => import("../pages/content/PostForUserUI/NewPostUI"));
const PostDetail = lazy(
  () => import("../features/content/PostDetailComponent"),
);
const SavedPage = lazy(() => import("../pages/saved/SavedPage"));
const CalendarPage = lazy(() => import("../pages/plan/CalendarPage"));
const IdeasPage = lazy(() => import("../pages/plan/IdeasPage"));
const ImageEditorPage = lazy(() => import("../pages/media/ImageEditorPage"));
const PlayerPage = lazy(() => import("../pages/media/PlayerPage"));
const CvPage = lazy(() => import("../pages/career/CvPage"));
const ProjectsPage = lazy(() => import("../pages/career/ProjectsPage"));
const ProjectPage = lazy(() => import("../pages/career/ProjectPage"));
const NotesPage = lazy(() => import("../pages/notes/NotesPage"));
const AppearancePage = lazy(() => import("../pages/settings/AppearancePage"));
const HelpPage = lazy(() => import("../pages/help/HelpPage"));
const ChangelogPage = lazy(() => import("../pages/help/ChangelogPage"));
const PrivacyPage = lazy(() => import("../pages/help/PrivacyPage"));
const OfflinePage = lazy(() => import("../pages/help/OfflinePage"));
const Portfolio = lazy(() => import("../pages/content/Portfolio/Portfolio"));
const RealtimeTest = lazy(() => import("../features/content/RealtimeTest"));
const PostManagement = lazy(
  () => import("../features/content/PostManagementComponent"),
);
const UserManagement = lazy(
  () => import("../features/system/UserManagementComponent"),
);

/** Chức năng chưa xong có trang riêng, địa chỉ lấy từ file khai báo chức năng. */
const soonRoutes = (needsLogin: boolean) =>
  soonPages(needsLogin).map((feature) => ({
    path: feature.route,
    element: <SoonPage key={feature.key} feature={feature} />,
  }));

/** Danh mục đầy đủ. Khách chỉ vào được khi cờ cấu hình cho phép. */
const hubRoutes = [
  { path: "/hub", element: <HubIndex /> },
  { path: "/hub/:group", element: <HubGroup /> },
  { path: "/hub/:group/:slug", element: <HubItemPage /> },
];

//get token
const routes = [
  {
    element: <AdminGuard />,
    children: [
      {
        path: "/admin",
        element: <DefaultLayout />,
        children: [
          { index: true, element: <Home /> },
          { path: "dashboard", element: <Dashboard /> },
          { path: "test", element: <ApiTest /> },
          { path: "roles", name: "Roles", element: <RoleManagement /> },

          {
            path: "roles/:roleId/permissions",
            name: "Permissions",
            element: <PermissionManagement />,
          },

          { path: "tags", name: "Tags", element: <TagList /> },
          {
            path: "categories",
            name: "Categories",
            element: <CategoryManagement />,
          },
          {
            path: "comments",
            name: "Comments",
            element: <CommentManagement />,
          },
          { path: "series", name: "Series", element: <SeriesList /> },
          { path: "posts", name: "Posts", element: <PostManagement /> },
          { path: "users", name: "Users", element: <UserManagement /> },
          { path: "users/newUser", name: "NewUser", element: <NewUser /> },
          { path: "roadmap", element: <AdminRoadmap /> },
          { path: "roadmap/:id", element: <RoadmapItemPage /> },
          { path: "hub/:group", element: <HubGroup admin /> },
        ],
      },
    ],
  },
  {
    element: <UserGuard />,
    children: [
      {
        element: <UserLayout />,
        children: [
          { path: "posts", element: <PostList /> },
          {
            path: "posts/:slug",
            element: <PostDetail />,
          },
          { path: "/profile", element: <Profile /> },
          { path: "/portfolio", element: <Portfolio /> },
          { path: "/collections", element: <SavedPage /> },
          { path: "/calendar", element: <CalendarPage /> },
          { path: "/ideas", element: <IdeasPage /> },
          { path: "/image-editor", element: <ImageEditorPage /> },
          { path: "/player", element: <PlayerPage /> },
          { path: "/cv", element: <CvPage /> },
          { path: "/notes", element: <NotesPage /> },
          { path: "/appearance", element: <AppearancePage /> },
          { path: "/projects", element: <ProjectsPage /> },
          { path: "/projects/:slug", element: <ProjectPage /> },
          { path: "/comment", element: <RealtimeTest /> },
          ...soonRoutes(true),
          ...(SHOW_SOON_TO_GUESTS ? [] : hubRoutes),
        ],
      },
    ],
  },
  {
    path: "/",
    element: <UserLayout />,
    children: [
      {
        index: true,
        element: <ContentHub />,
      },
      {
        path: "home",
        element: <ContentHub />,
      },
      { path: "roadmap", element: <Roadmap /> },
      { path: "help", element: <HelpPage /> },
      { path: "changelog", element: <ChangelogPage /> },
      { path: "privacy", element: <PrivacyPage /> },
      { path: "offline", element: <OfflinePage /> },
      ...soonRoutes(false),
      ...(SHOW_SOON_TO_GUESTS ? hubRoutes : []),
    ],
  },
  {
    path: "/new",
    element: <NewPost />,
  },
  { path: "/login", element: <LoginComponent /> },
  { path: "/register", element: <RegisterComponent /> },

  { path: "/403", element: <ForbiddenPage /> },
  { path: "/404", element: <NotFoundPage /> },
  { path: "*", element: <Navigate to="/404" replace /> },
];

export default routes;
