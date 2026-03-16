import { BrowserRouter, Routes, Route } from "react-router-dom";
import Signin from "./pages/AuthPages/Signin";
import Topic from "./pages/TopicPage/Topic";
import Link from "./pages/LinkPage/Link";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Signin />} />
        <Route path="/topics" element={<Topic />} />
        <Route path="/links/:topicId" element={<Link />} />
      </Routes>
    </BrowserRouter>
  );
}