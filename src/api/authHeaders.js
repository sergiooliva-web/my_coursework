export const getAuthHeaders = () => {
  const userId = localStorage.getItem('current_user_id');

  return {
    'Content-Type': 'application/json',
    ...(userId ? { 'X-User-Id': userId } : {}),
  };
};
