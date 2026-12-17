//storeContext.jsx

import { useState, createContext, useEffect, useCallback } from "react";
import { jwtDecode } from "jwt-decode";
import { promiseApi } from "../services/promiseApi";

// eslint-disable-next-line react-refresh/only-export-components
export const storeContext = createContext();

function isTokenExpired(token) {
  if (!token) return true;
  try {
    const decodedToken = jwtDecode(token);
    return !decodedToken.exp || decodedToken.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

export const StoreProvider = ({ children }) => {
  //define your states/functions/data here
  const [email, setEmail] = useState("");
  const [userEmail, setUserEmail] = useState(() => {
    const savedEmail = localStorage.getItem("userEmail");
    if (savedEmail) return savedEmail;

    try {
      const savedToken = localStorage.getItem("token");
      return savedToken ? jwtDecode(savedToken).email || "" : "";
    } catch {
      return "";
    }
  });
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isAuth, setIsAuth] = useState(() => {
    const savedToken = localStorage.getItem("token");
    return Boolean(savedToken && !isTokenExpired(savedToken));
  });
  const [promises, setPromises] = useState([]);

  const apiUrl = import.meta.env.VITE_BACKEND_URL;
  const token = localStorage.getItem("token");

  const getAllPromises = useCallback(async () => {
    try {
      const allPromises = await promiseApi.getAll(apiUrl, token);
      setPromises(allPromises);
      return allPromises;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }, [apiUrl, token]);

  useEffect(() => {
    if (!token || isTokenExpired(token)) {
      if (token) localStorage.removeItem("token");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getAllPromises().catch((error) => console.error(error));
  }, [getAllPromises, token]);

  //exporting states/functions/data
  const contextObj = {
    email,
    setEmail,
    userEmail,
    setUserEmail,
    password,
    setPassword,
    isLoading,
    setIsLoading,
    isAuth,
    setIsAuth,
    promises,
    setPromises,
    apiUrl,
    getAllPromises,
    token,
  };
  return (
    <storeContext.Provider value={contextObj}>{children}</storeContext.Provider>
  );
};
