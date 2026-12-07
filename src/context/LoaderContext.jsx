import { createContext, useContext, useEffect, useState } from "react";
import { hideGlobalLoader, showGlobalLoader, subscribeLoader, subscribeOpenFlyouts } from "./loaderStore";

const LoaderContext = createContext(null);

export function LoaderProvider({ children }) {
  const [isLoading, setIsLoading] = useState(false);
  const [isFlyoutOpen, setIsFlyoutOpen] = useState(false);

  useEffect(() => subscribeLoader(setIsLoading), []);
  useEffect(() => subscribeOpenFlyouts(setIsFlyoutOpen), []);

  return (
    <LoaderContext.Provider
      value={{
        isLoading,
        isFlyoutOpen,
        showLoader: showGlobalLoader,
        hideLoader: hideGlobalLoader,
      }}
    >
      {children}
    </LoaderContext.Provider>
  );
}

export function useLoader() {
  const loader = useContext(LoaderContext);

  if (!loader) {
    throw new Error("useLoader must be used inside LoaderProvider");
  }

  return loader;
}
