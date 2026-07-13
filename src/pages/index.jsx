import { lazy } from "react";

const HomePage = lazy(() => import("./home"))
const UsersPage = lazy(() => import("./users"))
const ProductsPage = lazy(() => import("./products"))
const PostsPage = lazy(() => import("./posts"))
const CommentsPage = lazy(() => import("./comments"))
const RetseptPage = lazy(() => import("./retsepe"))
const NotFoundPage = lazy(() => import("./not-found"))

export {HomePage,UsersPage,ProductsPage,PostsPage,CommentsPage,RetseptPage, NotFoundPage}