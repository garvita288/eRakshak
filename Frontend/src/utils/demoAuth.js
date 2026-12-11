
export const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem("erakshakCurrentUser") || "null");
  } catch {
    return null;
  }
};

export const getAllUsers = () => {
  try {
    return JSON.parse(localStorage.getItem("erakshakUsers") || "[]");
  } catch {
    return [];
  }
};

export const getMyComplaints = () => {
  const user = getCurrentUser();

  if (!user?.userId) return [];

  try {
    const complaints = JSON.parse(
      localStorage.getItem("erakshakComplaints") || "[]"
    );

    return complaints.filter(
      (complaint) => complaint.userId === user.userId
    );
  } catch {
    return [];
  }
};

export const saveCurrentUser = (updatedUser) => {
  localStorage.setItem(
    "erakshakCurrentUser",
    JSON.stringify(updatedUser)
  );

  const users = getAllUsers();

  const updatedUsers = users.map((user) =>
    user.userId === updatedUser.userId
      ? { ...user, ...updatedUser }
      : user
  );

  localStorage.setItem("erakshakUsers", JSON.stringify(updatedUsers));
};
 