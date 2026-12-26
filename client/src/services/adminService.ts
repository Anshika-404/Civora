const API_URL = "http://localhost:5000";

export interface AnalyticsOverview {
  totalComplaints: number;
  reported: number;
  resolved: number;
  closed: number;
  reopened: number;
  resolutionRate: string;
}

// Fetch overall analytics for admin dashboard
export const getOverallAnalytics = async (token: string) => {
  const response = await fetch(`${API_URL}/admin/analytics/overview`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch analytics");
  }

  return result.data as AnalyticsOverview;
};

// Fetch complaints for admin dashboard
export const getAllComplaints = async (token: string) => {
  const response = await fetch(`${API_URL}/admin/complaints`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch complaints!");
  }

  return result.data;
};

// Fetch all users for admin dashboard
export const getAllUsers = async (token: string) => {
  const response = await fetch(`${API_URL}/admin/users`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch users!");
  }

  return result.data;
};

// Assign complaint to an authority 
export const assignComplaint = async (
  complaintId: string,
  assignedTo: string,
  priority: string,
  token: string
) => {
  const response = await fetch(
    `${API_URL}/authority/complaints/${complaintId}/assign`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        assignedTo,
        priority,
      }),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to assign complaint!");
  }

  return result.data;
};