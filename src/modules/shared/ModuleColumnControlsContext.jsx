import { createContext, useContext, useMemo, useState } from "react";

const ModuleColumnControlsContext = createContext(null);

export function ModuleColumnControlsProvider({ children }) {
  const [columnControlsHost, setColumnControlsHost] = useState(null);
  const value = useMemo(() => ({ columnControlsHost, setColumnControlsHost }), [columnControlsHost]);

  return (
    <ModuleColumnControlsContext.Provider value={value}>
      {children}
    </ModuleColumnControlsContext.Provider>
  );
}

export const useModuleColumnControls = () => useContext(ModuleColumnControlsContext);
