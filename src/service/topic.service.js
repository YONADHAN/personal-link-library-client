import axiosInstance from "../api/axiosInstance";

export const getTopicsService = async () => {
  const response = await axiosInstance.get("/topic");
  return response.data;
};

export const createTopicService = async (data) => {
  const response = await axiosInstance.post("/topic", data);
  return response.data;
};