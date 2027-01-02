const API_URL = import.meta.env.VITE_API_URL;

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

// Update user role (Admin)
export const updateUserRole = async (
  userId: string,
  role: "citizen" | "authority" | "admin",
  token: string
) => {
  const response = await fetch(
    `${API_URL}/admin/users/${userId}/role`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ role }),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to update user role!");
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

// Fetch all departments
export const getAllDepartments = async (token: string) => {
  const response = await fetch(`${API_URL}/admin/departments`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch departments!");
  }

  return result.data;
};

// Fetch active departments (For Citizens)
export const getActiveDepartments = async (token: string) => {
  const response = await fetch(`${API_URL}/admin/departments/active`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch active departments!");
  }

  return result.data;
};

// Create a department
export const createDepartment = async (
  department: { name: string; category:string; description: string },
  token: string
) => {
  const response = await fetch(`${API_URL}/admin/departments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(department),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to create department!");
  }

  return result.data;
};

// Update department details
export const updateDepartment = async (
  id: string,
  department: { 
    name: string;
    category: string;
    description: string 
    },
  token: string
) => {
  const response = await fetch(`${API_URL}/admin/departments/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(department),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to update department!");
  }

  return result.data;
};

// Assign authorities to a department
export const assignDepartmentAuthorities = async (
  id: string,
  data: { head: string | null; authorities: string[] },
  token: string
) => {
  const response = await fetch(
    `${API_URL}/admin/departments/${id}/authorities`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to assign authorities!");
  }

  return result.data;
};

// Activate or deactivate a department
export const toggleDepartmentStatus = async (
  id: string,
  action: "activate" | "deactivate",
  token: string
) => {
  const response = await fetch(
    `${API_URL}/admin/departments/${id}/${action}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to update department status!");
  }

  return result.data;
};