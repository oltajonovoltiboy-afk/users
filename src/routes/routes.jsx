import { createBrowserRouter } from "react-router-dom";
import {
    CommentsPage,
    HomePage,
    PostsPage,
    ProductsPage,
    RetseptPage,
    UsersPage,
    NotFoundPage
} from "../pages";
import Root from "../components/Root";

const router = createBrowserRouter([
    {
        path: "/",  
        Component: Root,
        children: [
            {
                index: true, Component: HomePage
            },
            {
                path: "users", Component: UsersPage
            },
            {
                path: "products", Component: ProductsPage
            },
            {
                path: "comments", Component: CommentsPage
            },
            {
                path: "retsepe", Component: RetseptPage
            },
            {
                path: "posts", Component: PostsPage
            },
            {
                path: "*", Component: NotFoundPage
            }
        ]
    }
])

export {
    router
}
