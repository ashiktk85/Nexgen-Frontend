import employerAxiosInstance from "@/config/axiosConfig/employerAxiosInstance";
import { toast } from "sonner";

const toastEmployerActionError = (error, fallback) => {
  const status = error.response?.status;
  const message = status === 401
    ? (error.response?.data?.message || "Your session has expired. Please log in again.")
    : (error.response?.data?.message || fallback);
  toast.error(message);
};

export const setEmployerShopListing = async (shopId, listed) => {
  try {
    return await employerAxiosInstance.patch(`/shops/${shopId}/listing`, { listed });
  } catch (error) {
    toastEmployerActionError(error, "Couldn't update this shop");
    return null;
  }
};

export const deleteEmployerShop = async (shopId) => {
  try {
    return await employerAxiosInstance.delete(`/shops/${shopId}`);
  } catch (error) {
    toastEmployerActionError(error, "Couldn't delete this shop");
    return null;
  }
};

export const getActiveJobTitles = async () => {
  try {
    const response = await employerAxiosInstance.get("/job-titles");
    return response?.data?.response || [];
  } catch (error) {
    console.error("Error fetching job titles:", error);
    return [];
  }
};

export const getCustomCities = async ({ state, country = "IN", search = "" }) => {
  try {
    const params = new URLSearchParams({ state, country });
    if (search) params.append("search", search);
    const response = await employerAxiosInstance.get(`/cities?${params.toString()}`);
    return response?.data?.response || [];
  } catch (error) {
    console.error("Error fetching custom cities:", error);
    return [];
  }
};

export const saveCustomCity = async ({ name, state, country = "IN" }) => {
  const response = await employerAxiosInstance.post("/cities", { name, state, country });
  return response?.data?.response;
};

export const getCustomStates = async ({ country = "IN", search = "" }) => {
  try {
    const params = new URLSearchParams({ country });
    if (search) params.append("search", search);
    const response = await employerAxiosInstance.get(`/states?${params.toString()}`);
    return response?.data?.response || [];
  } catch (error) {
    console.error("Error fetching custom states:", error);
    return [];
  }
};

export const saveCustomState = async ({ name, country = "IN" }) => {
  const response = await employerAxiosInstance.post("/states", { name, country });
  return response?.data?.response;
};

export const employerAnalyticsData = async (employerId) => {
    try {
        const response = await employerAxiosInstance.get(`/analytics/${employerId}`)
        return response
    } catch (error) {
        console.error('Error in Analytics Data at employer Api service: ', error)
        let errorMessage = "An unexpected error occurred";
        if(error.response){
            errorMessage = error.response.data.message || `Error ${error.response.status}: ${error.response.statusText}`
        }
        toast.error(errorMessage)
    }
}