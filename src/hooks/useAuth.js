import { useAuthContext } from "../context/AuthContext";

/**
 * Custom hook to easily access auth state and methods
 */
export const useAuth = () => {
  return useAuthContext();
};

export default useAuth;
