import axiosInstance from "../api/axiosInstance";

export const createLinkService = async (data) => {
    const response = await axiosInstance.post("/link", data);
    return response.data;
};

export const getLinksByTopicService = async (topicId, cursor = "") => {
    const url = cursor
        ? `/link/topic/${topicId}?cursor=${cursor}`
        : `/link/topic/${topicId}`;

    const response = await axiosInstance.get(url);
    return response.data;
};

export const hideLinkService = async (id) => {
    const response = await axiosInstance.patch(`/link/${id}/hide`);
    return response.data;
};

export const searchLinksService = async (query) => {
    if (!query) return [];
    const response = await axiosInstance.get(`/link/search?q=${encodeURIComponent(query)}`);
    return response.data;
};
