const API_URL = "http://localhost:5000";

export interface Complaint {
  _id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  upvotes: number;
  priority: string;
  createdAt: string;
  images: string[];
  location?: {
  type: string;
  coordinates: [number, number];
};
}

interface MyComplaintsResponse {
  message: string;
  count: number;
  data: Complaint[];
}

export const getMyComplaints = async (token: string) => {
  const response = await fetch(
    `${API_URL}/complaints/my-complaints`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const result: MyComplaintsResponse = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch complaints!");
  }

  return result.data;
};

export const createComplaint = async (
  complaint: {
    title: string;
    description: string;
    category: string;
    longitude?: string;
    latitude?: string;
    images?: File[];
  },
  token: string
) => {
  const formData = new FormData();

  formData.append("title", complaint.title);
  formData.append("description", complaint.description);
  formData.append("category", complaint.category);

  if (complaint.longitude && complaint.latitude) {
    formData.append("longitude", complaint.longitude);
    formData.append("latitude", complaint.latitude);
  }

  complaint.images?.forEach((image) => {
    formData.append("images", image);
  });

  const response = await fetch(`${API_URL}/complaints`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to submit complaint!");
  }

  return result;
};

export const getComplaintById = async (
  complaintId: string,
  token: string
): Promise<Complaint> => {
  const response = await fetch(
    `${API_URL}/complaints/${complaintId}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Failed to fetch complaint details!"
    );
  }

  return result.data;
};

export const verifyComplaintResolution = async (
  complaintId: string,
  token: string
) => {
  const response = await fetch(
    `${API_URL}/complaints/${complaintId}/verify`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Failed to verify complaint resolution!"
    );
  }

  return result;
};

export const reopenComplaint = async (
  complaintId: string,
  reopenReason: string,
  token: string
) => {
  const response = await fetch(
    `${API_URL}/complaints/${complaintId}/reopen`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ reopenReason }),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Failed to reopen complaint!"
    );
  }

  return result;
};