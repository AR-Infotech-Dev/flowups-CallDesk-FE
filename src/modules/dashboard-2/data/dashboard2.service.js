import { makeRequest } from "@api/httpClient";

export const getDashboard2 = (filter) => makeRequest("/dashboard-2", {
  method: "POST",
  body: filter,
});
